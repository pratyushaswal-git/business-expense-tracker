/**
 * Lightweight shimmer placeholders for cold loads.
 *
 * Use Skeleton for atoms, the helpers for common dashboard / table shapes.
 */
export function Skeleton({ width = '100%', height = 14, radius = 8, style, className = '' }) {
  return (
    <span
      className={`skel ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

export function SkeletonMetricCards({ count = 4 }) {
  return (
    <div className="metrics-row">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="metric" style={{ background: 'var(--hover-bg)' }}>
          <Skeleton width={120} height={14} />
          <Skeleton width="60%" height={22} style={{ marginTop: 10 }} />
          <Skeleton width="40%" height={12} style={{ marginTop: 'auto' }} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonChartPanel({ height = 280 }) {
  return (
    <div className="card">
      <div className="card-header">
        <Skeleton width={160} height={16} />
      </div>
      <Skeleton width="100%" height={height} radius={12} />
    </div>
  );
}

export function SkeletonRows({ rows = 5, cols = 6 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c}>
              <Skeleton height={14} width={c === 0 ? 30 : c === cols - 1 ? 70 : '70%'} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
