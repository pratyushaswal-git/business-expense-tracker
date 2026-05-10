import { fmtCurrency } from '../lib/period.js';

export default function MetricCard({ label, value, delta, accent = 'slate' }) {
  const accents = {
    slate: 'text-slate-900',
    emerald: 'text-emerald-600',
    rose: 'text-rose-600',
  };
  const deltaColor =
    delta == null
      ? ''
      : delta > 0
      ? 'text-emerald-600'
      : delta < 0
      ? 'text-rose-600'
      : 'text-slate-500';
  const deltaSign = delta == null ? '' : delta > 0 ? '+' : delta < 0 ? '' : '±';

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`text-2xl font-semibold mt-1 tabular-nums ${accents[accent]}`}>
        {fmtCurrency(value)}
      </div>
      {delta != null && (
        <div className={`text-xs mt-1 ${deltaColor}`}>
          {deltaSign}
          {fmtCurrency(delta)} vs last month
        </div>
      )}
    </div>
  );
}
