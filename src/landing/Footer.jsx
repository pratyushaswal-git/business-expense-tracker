import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="lfooter">
      <div className="lfooter-inner">
        <div className="lfooter-col">
          <div className="lfooter-brand">
            <span className="lnav-mark">₹</span>
            <span>Expense Manager</span>
          </div>
          <p className="lfooter-blurb">
            An offline-first expense ledger built for Indian freelancers and small businesses.
            Your data stays on your device.
          </p>
        </div>

        <div className="lfooter-col">
          <div className="lfooter-heading">Product</div>
          <Link to="/app/" className="lfooter-link">Try the app</Link>
          <a href="/#features" className="lfooter-link">Features</a>
          <a href="/#faq" className="lfooter-link">FAQ</a>
          <a
            href="https://github.com/pratyushaswal-git/business-expense-tracker"
            target="_blank"
            rel="noopener noreferrer"
            className="lfooter-link"
          >
            GitHub
          </a>
        </div>

        <div className="lfooter-col">
          <div className="lfooter-heading">Legal</div>
          <Link to="/privacy" className="lfooter-link">Privacy Policy</Link>
          <Link to="/terms" className="lfooter-link">Terms &amp; Conditions</Link>
          <Link to="/contact" className="lfooter-link">Contact</Link>
        </div>
      </div>

      <div className="lfooter-base">
        <span>© {year} Pratyush Aswal</span>
        <span className="lfooter-sep">·</span>
        <span>Built in India · 🇮🇳</span>
      </div>
    </footer>
  );
}
