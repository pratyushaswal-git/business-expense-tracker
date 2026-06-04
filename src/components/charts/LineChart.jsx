import { useRef, useState } from 'react';
import { fmtINR } from '../../lib/format.js';
import { useChartWidth, niceMax } from './useChartWidth.js';
import TooltipChip from './TooltipChip.jsx';

// series: [{ label, color, data: [{ x, y }] }] — x shared across series.
export default function LineChart({ series, height = 280 }) {
  const [ref, w] = useChartWidth(620);
  const [hoverIdx, setHoverIdx] = useState(null);
  const svgRef = useRef(null);
  const all = series.flatMap((s) => s.data.map((p) => p.y));
  const max = Math.max(1, ...all);
  const top = niceMax(max);
  const ticks = 5;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => (top * i) / ticks);
  const padTop = 12, padBottom = 28, padLeft = 56, padRight = 12;
  const innerW = w - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const labels = series[0]?.data.map((p) => p.x) || [];

  function onMove(e) {
    if (!svgRef.current || labels.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - padLeft;
    if (x < 0 || x > innerW) { setHoverIdx(null); return; }
    const step = innerW / Math.max(1, labels.length - 1);
    const idx = Math.round(x / step);
    if (idx >= 0 && idx < labels.length) setHoverIdx(idx);
  }

  const hoverX = hoverIdx != null
    ? padLeft + (hoverIdx / Math.max(1, labels.length - 1)) * innerW
    : 0;
  // Tooltip Y: rough average of all series values at this idx, clamped near top
  const hoverY = hoverIdx != null
    ? Math.max(padTop, padTop + innerH - (Math.max(...series.map((s) => s.data[hoverIdx]?.y || 0)) / top) * innerH)
    : 0;

  return (
    <div ref={ref} className="chart-host" style={{ width: '100%' }}>
      <svg
        ref={svgRef}
        width={w}
        height={height}
        onMouseMove={onMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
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
        {/* Crosshair */}
        {hoverIdx != null && (
          <line
            x1={hoverX}
            x2={hoverX}
            y1={padTop}
            y2={padTop + innerH}
            stroke="var(--text-muted)"
            strokeDasharray="3 4"
            opacity="0.6"
            pointerEvents="none"
          />
        )}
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
                <circle
                  key={i}
                  cx={p[0]}
                  cy={p[1]}
                  r={i === hoverIdx ? 5 : 3}
                  fill="var(--card-bg)"
                  stroke={s.color}
                  strokeWidth="2"
                  style={{ transition: 'r .12s ease' }}
                />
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
      {hoverIdx != null && (
        <TooltipChip x={hoverX} y={hoverY} title={labels[hoverIdx]}>
          {series.map((s, i) => (
            <div className="chart-tooltip-row" key={i}>
              <span className="chart-tooltip-swatch" style={{ background: s.color }} />
              <span className="chart-tooltip-label">{s.label}</span>
              <span className="chart-tooltip-value">{fmtINR(s.data[hoverIdx]?.y || 0)}</span>
            </div>
          ))}
        </TooltipChip>
      )}
    </div>
  );
}
