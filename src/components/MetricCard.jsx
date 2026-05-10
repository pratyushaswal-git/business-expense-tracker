import { fmtCurrency, fmtCurrencyCompact } from '../lib/period.js';

const LARGE_THRESHOLD = 100000; // ≥ 1L → switch to compact display, exact in tooltip

const ACCENTS = {
  income: {
    surface: 'bg-card-income',
    ink: 'text-card-income-ink',
    chip: 'bg-emerald-100 text-emerald-700',
  },
  expense: {
    surface: 'bg-card-expense',
    ink: 'text-card-expense-ink',
    chip: 'bg-rose-100 text-rose-700',
  },
  net: {
    surface: 'bg-card-net',
    ink: 'text-card-net-ink',
    chip: 'bg-violet-100 text-violet-700',
  },
  neutral: {
    surface: 'bg-card-neutral',
    ink: 'text-card-neutral-ink',
    chip: 'bg-amber-100 text-amber-700',
  },
};

export default function MetricCard({ label, value, delta, accent = 'net', icon }) {
  const a = ACCENTS[accent] ?? ACCENTS.net;
  const deltaColor =
    delta == null
      ? ''
      : delta > 0
      ? 'text-emerald-700'
      : delta < 0
      ? 'text-rose-700'
      : 'text-slate-500';
  const deltaSign = delta == null ? '' : delta > 0 ? '+' : delta < 0 ? '' : '±';

  return (
    <div className={`${a.surface} rounded-xl2 shadow-card p-4 sm:p-5 flex flex-col gap-3 min-w-0`}>
      <div className="flex items-center gap-2">
        <span className={`w-8 h-8 rounded-lg grid place-items-center ${a.chip}`}>
          {icon ?? <span className="font-semibold">₹</span>}
        </span>
        <span className="text-sm text-slate-700 font-medium truncate">{label}</span>
      </div>
      <div
        className={`text-2xl sm:text-[26px] font-semibold tabular-nums leading-tight truncate ${a.ink}`}
        title={fmtCurrency(value)}
      >
        {Math.abs(value) >= LARGE_THRESHOLD ? fmtCurrencyCompact(value) : fmtCurrency(value)}
      </div>
      {delta != null && (
        <div className={`text-xs ${deltaColor}`}>
          {deltaSign}
          {fmtCurrency(delta)} vs last month
        </div>
      )}
    </div>
  );
}
