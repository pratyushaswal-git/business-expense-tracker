import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import AddTransactionModal from './AddTransactionModal.jsx';
import CommandPalette from './CommandPalette.jsx';
import OnboardingWizard from './OnboardingWizard.jsx';
import Dashboard from '../routes/Dashboard.jsx';
import Transactions from '../routes/Transactions.jsx';
import Settings from '../routes/Settings.jsx';
import { purgeOldTrash } from '../db/db.js';
import { useHotkeys } from '../hooks/useHotkeys.js';
import { useBusiness } from '../hooks/useBusiness.js';

const Reports = lazy(() => import('../routes/Reports.jsx'));

/**
 * The app's interactive shell — Sidebar + Topbar + page outlet + global
 * modals (Add transaction, Command palette, Onboarding wizard) + hotkeys.
 *
 * Mounted under /app/* by the top-level router. Visitors on the landing
 * pages never instantiate this tree, so its Dexie subscriptions, hotkeys,
 * and onboarding check stay scoped to actual app usage.
 */
export default function AppShell() {
  const [navOpen, setNavOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitial, setModalInitial] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [search, setSearch] = useState('');
  const business = useBusiness();

  useEffect(() => {
    // Purge trash entries older than 30 days. Fire-and-forget.
    purgeOldTrash().catch(() => { /* non-fatal */ });
  }, []);

  const openModal = useCallback((initial = null) => {
    setModalInitial(initial);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setModalInitial(null);
  }, []);

  useHotkeys({
    'n': () => openModal(),
    'mod+k': () => setPaletteOpen((o) => !o),
    '/': () => {
      const el = document.getElementById('topbar-search');
      if (el) { el.focus(); el.select?.(); }
    },
  });

  return (
    <div className="app">
      <div className="shell">
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
        <div className="main">
          <Topbar
            onMenu={() => setNavOpen((o) => !o)}
            onAddExpense={() => openModal()}
            onOpenPalette={() => setPaletteOpen(true)}
            search={search}
            setSearch={setSearch}
          />
          <Suspense fallback={<div className="page"><div className="card">Loading…</div></div>}>
            <Routes>
              <Route index element={<Dashboard search={search} onAddExpense={() => openModal()} onPrefillAdd={openModal} />} />
              <Route path="transactions" element={<Transactions search={search} onAddExpense={() => openModal()} />} />
              <Route path="reports" element={<Reports />} />
              <Route path="settings" element={<Settings />} />
            </Routes>
          </Suspense>
        </div>
      </div>
      <AddTransactionModal open={modalOpen} onClose={closeModal} initial={modalInitial} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onAddExpense={() => openModal()}
      />
      {business === null && <OnboardingWizard onDone={() => { /* useBusiness re-resolves automatically */ }} />}
    </div>
  );
}
