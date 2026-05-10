import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Dashboard from './routes/Dashboard.jsx';
import Transactions from './routes/Transactions.jsx';
import Settings from './routes/Settings.jsx';
import { seedCategoriesIfEmpty } from './db/seed.js';

const Reports = lazy(() => import('./routes/Reports.jsx'));

export default function App() {
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    seedCategoriesIfEmpty();
  }, []);

  return (
    <div className="md:flex min-h-screen">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="flex-1 min-w-0">
        <Topbar onMenu={() => setNavOpen(true)} />
        <main className="px-4 sm:px-6 py-6 max-w-7xl mx-auto">
          <Suspense fallback={<div className="text-slate-500">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
