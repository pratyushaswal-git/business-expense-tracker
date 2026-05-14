import { fmtINR } from '../../lib/format.js';

// data: [{ label, value, color }]
export default function HorizontalBars({ data, valueFmt = (v) => fmtINR(v, { compact: true }) }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) {
    return <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>No data yet.</div>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {data.map((d, i) => {
        const pct = (d.value / max) * 100;
        return (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{d.label}</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{valueFmt(d.value)}</span>
            </div>
            <div style={{ height: 8, borderRadius: 4, background: 'var(--hover-bg)', overflow: 'hidden' }}>
              <div style={{
                width: `${pct}%`,
                height: '100%',
                background: d.color,
                borderRadius: 4,
                animation: `growBar .7s cubic-bezier(.2,.8,.3,1.1) ${i * 0.06}s both`,
                transformOrigin: 'left center',
              }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
