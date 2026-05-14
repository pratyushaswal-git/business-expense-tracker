import { fmtINR } from '../../lib/format.js';
import { useChartWidth, niceMax } from './useChartWidth.js';

// data: [{ label, value }]
export default function BarChart({ data, height = 280, color = '#5b5bff', softColor = 'rgba(91,91,255,0.18)' }) {
  const [ref, w] = useChartWidth(620);
  const max = Math.max(1, ...data.map((d) => d.value));
  const top = niceMax(max);
  const ticks = 5;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => (top * i) / ticks);
  const padTop = 14, padBottom = 30, padLeft = 56, padRight = 12;
  const innerW = w - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const barW = data.length ? (innerW / data.length) * 0.45 : 0;
  const groupW = data.length ? innerW / data.length : 0;

  return (
    <div ref={ref} className="barchart-wrap">
      <svg width={w} height={height}>
        {tickValues.map((t, i) => {
          const y = padTop + innerH - (t / top) * innerH;
          return (
            <g key={i}>
              <line x1={padLeft} x2={w - padRight} y1={y} y2={y} stroke="var(--divider)" strokeDasharray={i === 0 ? '' : '2 4'} />
              <text x={padLeft - 8} y={y + 4} fontSize="11" textAnchor="end" fill="var(--text-muted)">
                {t === 0 ? '0' : fmtINR(t, { compact: true })}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const x = padLeft + groupW * i + (groupW - barW) / 2;
          const fgH = (d.value / top) * innerH;
          const fgY = padTop + innerH - fgH;
          return (
            <g key={i} className="bar-group" style={{ transformOrigin: `${x + barW / 2}px ${padTop + innerH}px` }}>
              <rect x={x} y={padTop} width={barW} height={innerH} rx={barW / 2} fill={softColor} />
              <rect
                className="bar-rect"
                x={x}
                y={fgY}
                width={barW}
                height={fgH}
                rx={barW / 2}
                fill={color}
                style={{
                  transformOrigin: `${x + barW / 2}px ${padTop + innerH}px`,
                  animation: `growBar .7s cubic-bezier(.2,.8,.3,1.1) ${i * 0.06}s both`,
                }}
              >
                <title>{`${d.label}: ${fmtINR(d.value)}`}</title>
              </rect>
              <text x={x + barW / 2} y={height - 10} fontSize="11" textAnchor="middle" fill="var(--text-muted)">{d.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
