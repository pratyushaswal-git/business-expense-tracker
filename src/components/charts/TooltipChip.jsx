/**
 * Shared floating tooltip chip for chart hover.
 *
 * Positioned absolutely inside a `position: relative` parent at (x, y), with
 * a -50% / -100% transform so the chip floats above the cursor / bar / point.
 *
 * Children: free-form. Use the helpers (`.chart-tooltip-row`,
 * `.chart-tooltip-swatch`, `.chart-tooltip-label`, `.chart-tooltip-value`)
 * defined in styles.css for consistent styling.
 */
export default function TooltipChip({ x, y, children, title }) {
  return (
    <div className="chart-tooltip" style={{ left: x, top: y }} role="tooltip">
      {title && <div className="chart-tooltip-title">{title}</div>}
      {children}
    </div>
  );
}
