import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Nav from './components/Nav.jsx';
import Dashboard from './routes/Dashboard.jsx';
import Transactions from './routes/Transactions.jsx';
import Settings from './routes/Settings.jsx';
import { seedCategoriesIfEmpty } from './db/seed.js';

const Reports = lazy(() => import('./routes/Reports.jsx'));

export default function App() {
  useEffect(() => {
    seedCategoriesIfEmpty();
  }, []);

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="max-w-5xl mx-auto px-4 py-6">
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
  );
}
