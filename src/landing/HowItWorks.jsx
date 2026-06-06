import { Icon } from '../lib/icons.jsx';

const STEPS = [
  {
    n: '01',
    icon: 'settings',
    title: '30-second setup',
    body: 'Pick a persona (Freelancer · Services · Consultant · Retail), your state, and whether you’re GST-registered. We seed starter categories tuned to your line of work.',
  },
  {
    n: '02',
    icon: 'plus',
    title: 'Add as you go',
    body: 'One-line quick-add parses ₹1,200 / lunch / food / cash in one keystroke. Full modal for receipts with GST, parties and tags. N opens it from anywhere.',
  },
  {
    n: '03',
    icon: 'chart',
    title: 'See your books, export to your CA',
    body: 'Dashboard rolls up the month. Reports drill into trends. One-click CSV with Income / Expense / Summary sections — ready to email your CA.',
  },
];

export default function HowItWorks() {
  return (
    <section className="lhow">
      <div className="lhow-inner">
        <div className="lhow-header">
          <span className="lfeat-eyebrow">How it works</span>
          <h2 className="lhow-title">Up and running in under a minute</h2>
          <p className="lhow-blurb">
            No onboarding call, no demo session required. Open the app, answer three questions, start logging.
          </p>
        </div>
        <div className="lhow-grid">
          {STEPS.map((s) => (
            <div className="lhow-card" key={s.n}>
              <div className="lhow-card-head">
                <span className="lhow-n">{s.n}</span>
                <span className="lhow-ico">
                  <Icon name={s.icon} size={18} strokeWidth={2.2} />
                </span>
              </div>
              <h3 className="lhow-card-title">{s.title}</h3>
              <p className="lhow-card-body">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
