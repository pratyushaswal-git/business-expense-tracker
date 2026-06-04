import { useState } from 'react';
import { fmtINR } from '../../lib/format.js';

// data: [{ label, value, color }]
export default function DonutChart({ data, size = 200, thickness = 28 }) {
  const [hover, setHover] = useState(null);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;

  // Center label state — defaults to total; on hover shows that segment
  const focused = hover != null ? data[hover] : null;
  const centerLabel = focused ? focused.label : 'Total';
  const centerValue = focused ? focused.value : total;
  const centerPct = focused ? Math.round((focused.value / total) * 100) : null;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="donut-chart">
      <g transform={`translate(${size / 2} ${size / 2}) rotate(-90)`}>
        <circle r={r} fill="none" stroke="var(--divider)" strokeWidth={thickness} />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const offset = -acc;
          acc += len + 4;
          const isHover = hover === i;
          return (
            <circle
              key={i}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={isHover ? thickness + 4 : thickness}
              strokeDasharray={`${Math.max(0, len - 4)} ${c}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{
                transformOrigin: '0 0',
                transition: 'stroke-width .15s ease',
                cursor: 'default',
                animation: `drawDonut .9s cubic-bezier(.2,.8,.3,1.1) ${i * 0.08}s both`,
              }}
            />
          );
        })}
      </g>
      {/* Center label */}
      <g transform={`translate(${size / 2} ${size / 2})`} pointerEvents="none">
        <text
          y={-4}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="var(--text-muted)"
          style={{ textTransform: 'uppercase', letterSpacing: '0.06em' }}
        >
          {centerLabel}
        </text>
        <text y={14} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">
          {fmtINR(centerValue, { compact: true })}
        </text>
        {centerPct != null && (
          <text y={30} textAnchor="middle" fontSize="10" fill="var(--text-secondary)">
            {centerPct}%
          </text>
        )}
      </g>
    </svg>
  );
}
