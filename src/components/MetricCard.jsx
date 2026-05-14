import { Icon } from '../lib/icons.jsx';
import { fmtINR } from '../lib/format.js';
import { useCountUp } from '../lib/useCountUp.js';
import Sparkline from './charts/Sparkline.jsx';

const ICON_BY_KIND = {
  balance: 'wallet',
  expense: 'trendDown',
  income: 'trendUp',
  net: 'target',
};

export default function MetricCard({ kind, title, value, prevValue, sparkData, sparkColor, accent, badge }) {
  const animated = useCountUp(value);
  const delta = prevValue ? ((value - prevValue) / Math.abs(prevValue)) * 100 : 0;
  // For expenses, a decrease is "good".
  const positive = kind === 'expense' ? delta < 0 : delta > 0;

  return (
    <div className={`metric ${kind}`} title={fmtINR(value, { paise: true })}>
      <div className="metric-head">
        <span className="ico"><Icon name={ICON_BY_KIND[kind]} size={16} strokeWidth={2} /></span>
        <span>{title}</span>
      </div>
      <div className="metric-value">{fmtINR(animated)}</div>
      <div className="metric-delta">
        {prevValue ? (
          <span className={`chip ${positive ? 'success' : 'danger'}`}>
            <Icon name={delta > 0 ? 'trendUp' : 'trendDown'} size={12} strokeWidth={2.4} />
            {Math.abs(delta).toFixed(1)}% vs last month
          </span>
        ) : null}
        {badge && <span className="chip">{badge}</span>}
      </div>
      {sparkData && sparkData.length > 1 && (
        <div className="metric-spark">
          <Sparkline data={sparkData} color={sparkColor || accent} height={56} />
        </div>
      )}
    </div>
  );
}
