import { Routes, Route } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import LandingShell from './landing/LandingShell.jsx';

/**
 * Top-level router. Two layout shells:
 *   /app/*  → the interactive app (Dashboard, Transactions, Reports, Settings)
 *   /*      → the public marketing site (Home, Privacy, Terms, Contact)
 *
 * `/app/*` is matched first because React Router v6 ranks more-specific paths
 * over splats. Everything else falls through to LandingShell.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/app/*" element={<AppShell />} />
      <Route path="/*" element={<LandingShell />} />
    </Routes>
  );
}
