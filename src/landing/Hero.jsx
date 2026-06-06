import { Link } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';

/**
 * Above-the-fold hero. Two-column layout on ≥820px, stacked below.
 * Image is a placeholder div in Batch 2; Batch 4 swaps in a real screenshot.
 */
export default function Hero() {
  return (
    <section className="lhero">
      <div className="lhero-inner">
        <div className="lhero-text">
          <span className="lhero-eyebrow">
            <span className="lhero-eyebrow-dot" />
            Built in India for Indian SMBs
          </span>
          <h1 className="lhero-title">
            The expense tracker built for{' '}
            <span className="lhero-title-grad">Indian SMBs</span>
          </h1>
          <p className="lhero-sub">
            GST-aware. Offline-first. INR by default. Add an expense in two seconds,
            see your books at a glance, export to your CA in one click.
          </p>
          <div className="lhero-ctas">
            <a href="#demo" className="lhero-cta lhero-cta--primary">
              Book a demo
              <Icon name="arrow" size={14} strokeWidth={2.4} />
            </a>
            <Link to="/app/" className="lhero-cta lhero-cta--secondary">
              Try the app
              <Icon name="arrow" size={14} strokeWidth={2.4} />
            </Link>
          </div>
          <div className="lhero-meta">
            <span className="lhero-meta-item">
              <Icon name="check" size={12} strokeWidth={2.6} /> No signup
            </span>
            <span className="lhero-meta-item">
              <Icon name="check" size={12} strokeWidth={2.6} /> No cloud
            </span>
            <span className="lhero-meta-item">
              <Icon name="check" size={12} strokeWidth={2.6} /> Works offline
            </span>
          </div>
        </div>

        <div className="lhero-visual">
          <div className="lhero-screenshot">
            <div className="lhero-screenshot-chrome">
              <span className="lhero-screenshot-dot" />
              <span className="lhero-screenshot-dot" />
              <span className="lhero-screenshot-dot" />
              <span className="lhero-screenshot-url">app/dashboard</span>
            </div>
            <div className="lhero-screenshot-body">
              <div className="lhero-screenshot-fallback">
                <Icon name="dashboard" size={48} strokeWidth={1.4} />
                <span>Dashboard preview</span>
              </div>
              <img
                src="/screenshots/dashboard.png"
                alt="Business Expense Manager dashboard with metric cards, charts and recent transactions"
                loading="eager"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          </div>
          <div className="lhero-blob lhero-blob--a" aria-hidden="true" />
          <div className="lhero-blob lhero-blob--b" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
