import { fmtINR } from '../../lib/format.js';

// data: [{ label, value, color }]
export default function DonutChart({ data, size = 200, thickness = 28 }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g transform={`translate(${size / 2} ${size / 2}) rotate(-90)`}>
        <circle r={r} fill="none" stroke="var(--divider)" strokeWidth={thickness} />
        {data.map((d, i) => {
          const len = (d.value / total) * c;
          const offset = -acc;
          acc += len + 4;
          return (
            <circle
              key={i}
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth={thickness}
              strokeDasharray={`${Math.max(0, len - 4)} ${c}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{
                transformOrigin: '0 0',
                animation: `drawDonut .9s cubic-bezier(.2,.8,.3,1.1) ${i * 0.08}s both`,
              }}
            >
              <title>{`${d.label}: ${fmtINR(d.value)}`}</title>
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
