import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import {
  bucketKey,
  categoryBreakdown,
  currentMonthKey,
  fmtCurrency,
  previousMonthKey,
  totals,
} from '../lib/period.js';
import MetricCard from '../components/MetricCard.jsx';
import CategoryDonut from '../components/CategoryDonut.jsx';

export default function Dashboard() {
  const transactions = useLiveQuery(
    () => db.transactions.orderBy('date').reverse().toArray(),
    [],
    [],
  );

  const { current, previous, donut, recent, monthLabel } = useMemo(() => {
    const now = new Date();
    const curKey = currentMonthKey(now);
    const prevKey = previousMonthKey(now);
    const inMonth = (key) => (t) => bucketKey(t.date, 'month') === key;

    return {
      current: totals(transactions, inMonth(curKey)),
      previous: totals(transactions, inMonth(prevKey)),
      donut: categoryBreakdown(
        transactions,
        (t) => t.type === 'expense' && bucketKey(t.date, 'month') === curKey,
      ),
      recent: transactions.slice(0, 5),
      monthLabel: now.toLocaleString(undefined, { month: 'long', year: 'numeric' }),
    };
  }, [transactions]);

  return (
    <section className="space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-500">{monthLabel}</p>
        </div>
        <Link
          to="/transactions"
          className="text-sm bg-slate-900 text-white px-3 py-1.5 rounded-md hover:bg-slate-800"
        >
          Add transaction
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          label="Income"
          value={current.income}
          delta={current.income - previous.income}
          accent="emerald"
        />
        <MetricCard
          label="Expenses"
          value={current.expense}
          delta={current.expense - previous.expense}
          accent="rose"
        />
        <MetricCard
          label="Profit / Loss"
          value={current.net}
          delta={current.net - previous.net}
          accent={current.net >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <h2 className="font-medium mb-2">Top expense categories</h2>
          <CategoryDonut data={donut} />
          {donut.length > 0 && (
            <ul className="mt-3 space-y-1 text-sm">
              {donut.map((d) => (
                <li key={d.name} className="flex justify-between">
                  <span className="text-slate-700">{d.name}</span>
                  <span className="tabular-nums text-slate-600">{fmtCurrency(d.value)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-medium">Recent transactions</h2>
            <Link to="/transactions" className="text-xs text-slate-500 hover:text-slate-900">
              View all →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-slate-500">Nothing yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((t) => (
                <li key={t.id} className="flex items-center gap-2 py-2 text-sm">
                  <span className="text-slate-500 w-20 shrink-0">{t.date}</span>
                  <span className="flex-1 truncate">
                    <span className="font-medium">{t.category}</span>
                    {t.note && <span className="text-slate-500"> · {t.note}</span>}
                  </span>
                  <span
                    className={`tabular-nums font-medium ${
                      t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {fmtCurrency(t.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
