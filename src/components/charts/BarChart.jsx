import { useState } from 'react';
import { fmtINR } from '../../lib/format.js';
import { useChartWidth, niceMax } from './useChartWidth.js';
import TooltipChip from './TooltipChip.jsx';

// data: [{ label, value }]
export default function BarChart({ data, height = 280, color = '#5b5bff', softColor = 'rgba(91,91,255,0.18)' }) {
  const [ref, w] = useChartWidth(620);
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const top = niceMax(max);
  const ticks = 5;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => (top * i) / ticks);
  const padTop = 14, padBottom = 30, padLeft = 56, padRight = 12;
  const innerW = w - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const barW = data.length ? (innerW / data.length) * 0.45 : 0;
  const groupW = data.length ? innerW / data.length : 0;

  const hovered = hover != null ? data[hover] : null;
  const hoveredX = hover != null ? padLeft + groupW * hover + groupW / 2 : 0;
  const hoveredY = hovered ? padTop + innerH - (hovered.value / top) * innerH : 0;

  return (
    <div ref={ref} className="barchart-wrap chart-host">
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
          const isHover = hover === i;
          return (
            <g
              key={i}
              className="bar-group"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: 'default' }}
            >
              {/* Wide invisible hit area so hover catches even tiny bars */}
              <rect x={padLeft + groupW * i} y={padTop} width={groupW} height={innerH} fill="transparent" />
              <rect x={x} y={padTop} width={barW} height={innerH} rx={barW / 2} fill={softColor} />
              <rect
                className={`bar-rect${isHover ? ' bar-rect-active' : ''}`}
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
              />
              <text x={x + barW / 2} y={height - 10} fontSize="11" textAnchor="middle" fill="var(--text-muted)">{d.label}</text>
            </g>
          );
        })}
      </svg>
      {hovered && (
        <TooltipChip x={hoveredX} y={hoveredY} title={hovered.label}>
          <div className="chart-tooltip-row">
            <span className="chart-tooltip-swatch" style={{ background: color }} />
            <span className="chart-tooltip-value" style={{ marginLeft: 0 }}>{fmtINR(hovered.value)}</span>
          </div>
        </TooltipChip>
      )}
    </div>
  );
}
