import { Icon } from '../lib/icons.jsx';

const ITEMS = [
  { icon: 'wallet',   title: 'INR by default',     sub: 'Indian digit grouping, ₹ prefix, FY starts April.' },
  { icon: 'target',   title: 'GST when you need it', sub: 'Opt-in slabs · CGST/SGST/IGST auto-split · HSN/SAC.' },
  { icon: 'check',    title: 'Single-user simple',  sub: 'No accounts, no team setup, no permissions.' },
  { icon: 'clock',    title: 'Offline-first PWA',   sub: 'Install to home screen. Works without signal.' },
];

export default function TrustLine() {
  return (
    <section className="ltrust">
      <div className="ltrust-inner">
        {ITEMS.map((it) => (
          <div className="ltrust-item" key={it.title}>
            <span className="ltrust-ico">
              <Icon name={it.icon} size={18} strokeWidth={2.2} />
            </span>
            <div>
              <div className="ltrust-title">{it.title}</div>
              <div className="ltrust-sub">{it.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
