import { Link } from 'react-router-dom';
import { Icon } from '../../lib/icons.jsx';
import Hero from '../../landing/Hero.jsx';
import TrustLine from '../../landing/TrustLine.jsx';
import FeatureBlock from '../../landing/FeatureBlock.jsx';
import HowItWorks from '../../landing/HowItWorks.jsx';
import FAQ from '../../landing/FAQ.jsx';
import PortfolioCTA from '../../landing/PortfolioCTA.jsx';

const FEATURES = [
  {
    id: 'features',
    side: 'left',
    eyebrow: 'Quick capture',
    title: 'Add transactions in seconds, not minutes',
    blurb:
      'A one-line quick-add bar that understands how Indian SMBs actually talk to their books.',
    image: '/screenshots/quick-add.png',
    imageAlt: 'Quick-add bar parsing "1.2k swiggy food upi" into amount, category and mode chips',
    bullets: [
      {
        title: 'Quick-add parser',
        body:
          'Type "1.2k swiggy food upi" or "+50000 invoice client bank" — it parses amount, mode, category and note. Handles ₹, commas, k/L shorthand, GPay/PhonePe/Paytm synonyms.',
      },
      {
        title: 'Hotkeys everywhere',
        body:
          'N opens the full modal from any screen. ⌘K (or Ctrl+K) opens the command palette. / jumps to search.',
      },
      {
        title: 'Command palette',
        body:
          'Fuzzy search across navigation, actions (toggle theme, load demo data, open trash) and your 20 most-recent transactions.',
      },
      {
        title: 'Soft delete + undo',
        body:
          'Every delete is recoverable. Toast pops with an Undo button for 6 s; deleted rows sit in Trash for 30 days before auto-purge.',
      },
    ],
  },
  {
    side: 'right',
    eyebrow: 'GST + Clients & Vendors',
    title: 'GST that doesn’t get in the way',
    blurb:
      'Opt in if you’re registered. Skip it if you’re not. The app adapts to either workflow.',
    image: '/screenshots/gst-modal.png',
    imageAlt: 'Add Transaction modal with GST section expanded showing 18% rate and CGST/SGST split preview',
    bullets: [
      {
        title: 'Opt-in per business',
        body:
          'During onboarding, pick Yes / No / Decide later. Non-GST freelancers never see a GST field. Flip it on later without losing data.',
      },
      {
        title: 'All four slabs + intra/inter-state split',
        body:
          '0, 5, 12, 18, 28%. The app reads your state and the linked party’s, then auto-splits CGST + SGST (same state) or routes the full amount to IGST (different state).',
      },
      {
        title: 'Clients & vendors as first-class entities',
        body:
          'Add once with GSTIN, state, email, phone. Link to income (Client) or expense (Vendor). The party’s GSTIN is snapshotted onto the transaction so historical reports stay stable.',
      },
      {
        title: 'HSN/SAC + invoice numbers',
        body:
          'Captured per transaction. GST 3B summary + GSTR-1 export are on the immediate roadmap.',
      },
    ],
  },
  {
    side: 'left',
    eyebrow: 'Recurring + Budgets',
    title: 'Set rules once, let the app remind you',
    blurb:
      'Rent, retainers, SaaS subscriptions, monthly salaries — schedule them once and approve as they come due.',
    image: '/screenshots/recurring.png',
    imageAlt: 'Dashboard widget showing recurring transactions due, with Approve, Skip and Approve all buttons',
    bullets: [
      {
        title: 'Four cadences',
        body:
          'Monthly on day-of-month (1-28). Weekly on day-of-week, every N weeks. Yearly on month + day. Custom every N days.',
      },
      {
        title: 'Nothing auto-inserts',
        body:
          'Due rules surface on the Dashboard as an amber "N due" card. Approve, Skip, or batch-approve all. A forgotten subscription never silently drains your ledger.',
      },
      {
        title: 'Per-category monthly budgets',
        body:
          'Cap each expense category. Inline-edit the cap. Dashboard renders live spend-vs-budget bars colour-graded green / amber / red.',
      },
      {
        title: 'Smart alerts',
        body:
          'Soft warning at 80% of cap, hard alert at 100%. Spending-spike detection vs last month. Idle-ledger nudges if you haven’t logged in a week.',
      },
    ],
  },
  {
    side: 'right',
    eyebrow: 'Multi-account + Reports',
    title: 'Multiple accounts. Real reports. Clean exports.',
    blurb:
      'From a single cash drawer to multiple bank accounts — the ledger scales without bloat.',
    image: '/screenshots/reports.png',
    imageAlt: 'Reports page with income vs expense trend, top categories and payment-mode breakdown',
    bullets: [
      {
        title: 'Opt-in multi-account',
        body:
          'Most freelancers use one account. Enable in Settings when you grow into HDFC, ICICI, Cash, UPI wallet separately. Per-account live balances on the Dashboard.',
      },
      {
        title: 'Tags + parties + categories',
        body:
          'Slice transactions any way you need. Free-form tags (#q1, #project-acme) for cross-cutting reports.',
      },
      {
        title: 'Reports',
        body:
          'Monthly / quarterly / yearly toggle. Income-vs-expense trend, top income/expense categories, payment-mode breakdown, period totals.',
      },
      {
        title: 'Section-style CSV',
        body:
          'One file with === Income === / === Expense === / === Summary === blocks at chosen granularity. Hand-deliver to your CA. Custom SVG charts mean the whole app ships in ~120 KB gzipped.',
      },
    ],
  },
];

export default function Home() {
  return (
    <>
      <Hero />
      <TrustLine />

      {FEATURES.map((f) => (
        <FeatureBlock key={f.title} {...f} />
      ))}

      {/* Privacy & offline story */}
      <section className="lprivacy">
        <div className="lprivacy-inner">
          <span className="lprivacy-badge">
            <Icon name="check" size={14} strokeWidth={2.6} /> Local-first by design
          </span>
          <h2 className="lprivacy-title">Your books never leave your device</h2>
          <p className="lprivacy-blurb">
            No cloud. No accounts. No server you can be locked out of. Every transaction lives in
            your browser&rsquo;s IndexedDB. Install the PWA to your home screen and the app works
            without signal &mdash; reads and writes are instant because they&rsquo;re local.
            When you want to clear it all, clear your browser data &mdash; we don&rsquo;t have a
            backup because we never had a copy.
          </p>
          <div className="lprivacy-stats">
            <div className="lprivacy-stat">
              <div className="lprivacy-stat-n">0</div>
              <div className="lprivacy-stat-l">tracking pixels</div>
            </div>
            <div className="lprivacy-stat">
              <div className="lprivacy-stat-n">0</div>
              <div className="lprivacy-stat-l">analytics scripts</div>
            </div>
            <div className="lprivacy-stat">
              <div className="lprivacy-stat-n">0</div>
              <div className="lprivacy-stat-l">third-party requests</div>
            </div>
            <div className="lprivacy-stat">
              <div className="lprivacy-stat-n">100%</div>
              <div className="lprivacy-stat-l">local-first</div>
            </div>
          </div>
        </div>
      </section>

      <HowItWorks />
      <FAQ />

      {/* Final demo CTA — Batch 2 shows a clean placeholder; Batch 3 wires the real form here */}
      <section className="ldemo" id="demo">
        <div className="ldemo-inner">
          <span className="lfeat-eyebrow">Book a demo</span>
          <h2 className="ldemo-title">See it on your numbers</h2>
          <p className="ldemo-blurb">
            Want a 15-minute walkthrough tailored to your business? Drop your details and
            I&rsquo;ll get back the same day.
          </p>
          <div className="ldemo-placeholder">
            <Icon name="info" size={16} strokeWidth={2.2} />
            <span>
              Contact form coming in the next update. For now,{' '}
              <Link to="/contact" className="ldemo-placeholder-link">
                use the contact page
              </Link>{' '}
              or try the app directly.
            </span>
          </div>
          <div className="ldemo-fallback-ctas">
            <Link to="/app/" className="lhero-cta lhero-cta--primary">
              Try the app
              <Icon name="arrow" size={14} strokeWidth={2.4} />
            </Link>
            <Link to="/contact" className="lhero-cta lhero-cta--secondary">
              Contact me
              <Icon name="arrow" size={14} strokeWidth={2.4} />
            </Link>
          </div>
        </div>
      </section>

      <PortfolioCTA />
    </>
  );
}
