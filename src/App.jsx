import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import AddTransactionModal from './components/AddTransactionModal.jsx';
import Dashboard from './routes/Dashboard.jsx';
import Transactions from './routes/Transactions.jsx';
import Settings from './routes/Settings.jsx';
import { seedCategoriesIfEmpty } from './db/seed.js';

const Reports = lazy(() => import('./routes/Reports.jsx'));

export default function App() {
  const [navOpen, setNavOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    seedCategoriesIfEmpty();
  }, []);

  const openModal = () => setModalOpen(true);

  return (
    <div className="app">
      <div className="shell">
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
        <div className="main">
          <Topbar
            onMenu={() => setNavOpen((o) => !o)}
            onAddExpense={openModal}
            search={search}
            setSearch={setSearch}
          />
          <Suspense fallback={<div className="page"><div className="card">Loading…</div></div>}>
            <Routes>
              <Route path="/" element={<Dashboard search={search} onAddExpense={openModal} />} />
              <Route path="/transactions" element={<Transactions search={search} onAddExpense={openModal} />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Suspense>
        </div>
      </div>
      <AddTransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
