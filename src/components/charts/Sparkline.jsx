import { useChartWidth } from './useChartWidth.js';

export default function Sparkline({ data, color = '#5b5bff', height = 56, fill = true }) {
  const [ref, w] = useChartWidth(160);
  if (!data.length) return <div ref={ref} />;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pad = 4;
  const innerH = height - pad * 2;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1 || 1)) * w;
    const y = pad + innerH - ((v - min) / range) * innerH;
    return [x, y];
  });
  const path = pts.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ');
  const areaPath = `${path} L ${pts[pts.length - 1][0]} ${height} L ${pts[0][0]} ${height} Z`;
  const id = `sg-${Math.abs(color.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0))}`;
  return (
    <div ref={ref} style={{ width: '100%', height }}>
      <svg width={w} height={height} preserveAspectRatio="none">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {fill && <path d={areaPath} fill={`url(#${id})`} />}
        <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  );
}
