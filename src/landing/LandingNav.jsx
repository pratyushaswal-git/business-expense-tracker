import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';

/**
 * Sticky top nav for the marketing site. Transparent at scroll-top, gains a
 * blurred backdrop + border once you scroll past ~24px. Collapses to a
 * hamburger drawer below 820px.
 */
export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the drawer on route change (link clicks)
  const closeDrawer = () => setOpen(false);

  return (
    <header className={`lnav ${scrolled ? 'lnav--scrolled' : ''}`}>
      <div className="lnav-inner">
        <Link to="/" className="lnav-brand" onClick={closeDrawer}>
          <span className="lnav-mark">₹</span>
          <span className="lnav-name">Expense Manager</span>
        </Link>

        <button
          type="button"
          className="lnav-burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'x' : 'menu'} size={20} strokeWidth={2.2} />
        </button>

        <nav className={`lnav-links ${open ? 'lnav-links--open' : ''}`}>
          <a href="/#features" className="lnav-link" onClick={closeDrawer}>Features</a>
          <a href="/#faq" className="lnav-link" onClick={closeDrawer}>FAQ</a>
          <NavLink to="/contact" className="lnav-link" onClick={closeDrawer}>Contact</NavLink>
          <a href="/#demo" className="lnav-link lnav-link--cta" onClick={closeDrawer}>Book a demo</a>
          <Link to="/app/" className="lnav-link lnav-link--app" onClick={closeDrawer}>
            Try the app
            <Icon name="arrow" size={12} strokeWidth={2.4} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
