import { fmtINR } from '../../lib/format.js';
import { useChartWidth, niceMax } from './useChartWidth.js';

// series: [{ label, color, data: [{ x, y }] }] — x shared across series.
export default function LineChart({ series, height = 280 }) {
  const [ref, w] = useChartWidth(620);
  const all = series.flatMap((s) => s.data.map((p) => p.y));
  const max = Math.max(1, ...all);
  const top = niceMax(max);
  const ticks = 5;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => (top * i) / ticks);
  const padTop = 12, padBottom = 28, padLeft = 56, padRight = 12;
  const innerW = w - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const labels = series[0]?.data.map((p) => p.x) || [];

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <svg width={w} height={height}>
        {tickValues.map((t, i) => {
          const y = padTop + innerH - (t / top) * innerH;
          return (
            <g key={i}>
              <line x1={padLeft} x2={w - padRight} y1={y} y2={y} stroke="var(--divider)" strokeDasharray={i === 0 ? '' : '2 4'} />
              <text x={padLeft - 8} y={y + 4} fontSize="11" textAnchor="end" fill="var(--text-muted)">{t === 0 ? '0' : fmtINR(t, { compact: true })}</text>
            </g>
          );
        })}
        {labels.map((lab, i) => {
          const x = padLeft + (i / (labels.length - 1 || 1)) * innerW;
          return <text key={i} x={x} y={height - 10} fontSize="11" textAnchor="middle" fill="var(--text-muted)">{lab}</text>;
        })}
        {series.map((s, si) => {
          const pts = s.data.map((p, i) => {
            const x = padLeft + (i / (s.data.length - 1 || 1)) * innerW;
            const y = padTop + innerH - (p.y / top) * innerH;
            return [x, y];
          });
          const path = pts.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ');
          const areaPath = `${path} L ${pts[pts.length - 1]?.[0] ?? padLeft} ${padTop + innerH} L ${pts[0]?.[0] ?? padLeft} ${padTop + innerH} Z`;
          const id = `lg-${si}-${Math.abs(s.color.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0))}`;
          return (
            <g key={si}>
              <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill={`url(#${id})`} />
              <path d={path} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
                <animate attributeName="stroke-dasharray" from="2000 2000" to="2000 0" dur=".9s" fill="freeze" />
              </path>
              {pts.map((p, i) => (
                <circle key={i} cx={p[0]} cy={p[1]} r="3" fill="var(--card-bg)" stroke={s.color} strokeWidth="2">
                  <title>{`${s.label} ${s.data[i].x}: ${fmtINR(s.data[i].y)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', gap: 14, marginTop: 8, paddingLeft: 56, flexWrap: 'wrap' }}>
        {series.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}
