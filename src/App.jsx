import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import AddTransactionModal from './components/AddTransactionModal.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import OnboardingWizard from './components/OnboardingWizard.jsx';
import Dashboard from './routes/Dashboard.jsx';
import Transactions from './routes/Transactions.jsx';
import Settings from './routes/Settings.jsx';
import { purgeOldTrash } from './db/db.js';
import { useHotkeys } from './hooks/useHotkeys.js';
import { useBusiness } from './hooks/useBusiness.js';

const Reports = lazy(() => import('./routes/Reports.jsx'));

export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalInitial, setModalInitial] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [search, setSearch] = useState('');
  const business = useBusiness();

  useEffect(() => {
    // Purge trash entries older than 30 days. Fire-and-forget.
    // Category seeding now happens during onboarding (per-persona) — see OnboardingWizard.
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
              <Route path="/" element={<Dashboard search={search} onAddExpense={() => openModal()} onPrefillAdd={openModal} />} />
              <Route path="/transactions" element={<Transactions search={search} onAddExpense={() => openModal()} />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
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
