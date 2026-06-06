import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import LandingNav from './LandingNav.jsx';
import Footer from './Footer.jsx';
import StandaloneRedirect from './StandaloneRedirect.jsx';
import Home from '../routes/landing/Home.jsx';
import Privacy from '../routes/landing/Privacy.jsx';
import Terms from '../routes/landing/Terms.jsx';
import Contact from '../routes/landing/Contact.jsx';

/**
 * Marketing-site shell. No Dexie subscriptions, no app hotkeys, no service-worker
 * dependency — pure presentation layer. The StandaloneRedirect handles installed
 * PWAs whose cached start_url is still '/'.
 *
 * Pages: /, /privacy, /terms, /contact. Anything else under '/' falls back to
 * the home page (since the landing routes are mounted under a splat).
 */
export default function LandingShell() {
  const { pathname, hash } = useLocation();

  // Scroll to top on route change; respect #hash anchors for in-page jumps
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <div className="landing-root">
      <StandaloneRedirect />
      <LandingNav />
      <main className="landing-main">
        <Routes>
          <Route index element={<Home />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
