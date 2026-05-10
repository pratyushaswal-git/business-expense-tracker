import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import {
  bucketKey,
  bucketLabel,
  categoryBreakdown,
  currentMonthKey,
  fmtCurrency,
  lastNBuckets,
  previousMonthKey,
  totals,
} from '../lib/period.js';
import MetricCard from '../components/MetricCard.jsx';
import CategoryDonut from '../components/CategoryDonut.jsx';
import MonthlyBarChart from '../components/MonthlyBarChart.jsx';

export default function Dashboard() {
  const transactions = useLiveQuery(
    () => db.transactions.orderBy('date').reverse().toArray(),
    [],
    [],
  );

  const data = useMemo(() => {
    const now = new Date();
    const curKey = currentMonthKey(now);
    const prevKey = previousMonthKey(now);
    const inMonth = (key) => (t) => bucketKey(t.date, 'month') === key;

    const current = totals(transactions, inMonth(curKey));
    const previous = totals(transactions, inMonth(prevKey));
    const allTime = totals(transactions);

    const sixMonths = lastNBuckets(6, 'month', now).map((k) => {
      const t = totals(transactions, inMonth(k));
      return { label: bucketLabel(k, 'month'), Expense: t.expense };
    });

    const expenseDelta = current.expense - previous.expense;

    return {
      current,
      previous,
      allTime,
      sixMonths,
      donut: categoryBreakdown(
        transactions,
        (t) => t.type === 'expense' && bucketKey(t.date, 'month') === curKey,
      ),
      recent: transactions.slice(0, 5),
      monthLabel: now.toLocaleString(undefined, { month: 'long', year: 'numeric' }),
      // For the bar chart subtitle
      monthlyDelta: expenseDelta,
    };
  }, [transactions]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-500">{data.monthLabel}</p>
        </div>
        <Link
          to="/transactions"
          className="text-sm bg-brand-600 text-white px-3 py-2 rounded-lg hover:bg-brand-700"
        >
          + Add transaction
        </Link>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          accent="net"
          label="Account Balance"
          value={data.allTime.net}
          icon={<Icon path="M3 7h18M3 12h18M3 17h18" />}
        />
        <MetricCard
          accent="expense"
          label="Monthly Expenses"
          value={data.current.expense}
          delta={data.current.expense - data.previous.expense}
          icon={<Icon path="M12 19V5M5 12l7-7 7 7" />}
        />
        <MetricCard
          accent="income"
          label="Monthly Income"
          value={data.current.income}
          delta={data.current.income - data.previous.income}
          icon={<Icon path="M12 5v14M5 12l7 7 7-7" />}
        />
        <MetricCard
          accent={data.current.net >= 0 ? 'income' : 'expense'}
          label="Profit / Loss"
          value={data.current.net}
          delta={data.current.net - data.previous.net}
          icon={<Icon path="M3 12h4l3-8 4 16 3-8h4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white rounded-xl2 shadow-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="font-semibold">Monthly Expenses</h2>
              <p className="text-xs text-slate-500">Last 6 months</p>
            </div>
            {data.monthlyDelta !== 0 && (
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  data.monthlyDelta < 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {data.monthlyDelta < 0 ? '↓' : '↑'} {fmtCurrency(Math.abs(data.monthlyDelta))} vs last month
              </span>
            )}
          </div>
          <MonthlyBarChart data={data.sixMonths} dataKey="Expense" />
        </div>

        <div className="bg-white rounded-xl2 shadow-card p-4 sm:p-5">
          <h2 className="font-semibold mb-3">Top Category</h2>
          <CategoryDonut data={data.donut} />
        </div>
      </div>

      <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
        <div className="flex items-center justify-between p-4 sm:p-5 pb-3">
          <h2 className="font-semibold">Recent Expenses</h2>
          <Link to="/transactions" className="text-xs text-brand-700 hover:underline">
            View all →
          </Link>
        </div>
        {data.recent.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-slate-500">Nothing yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-slate-500 border-y border-slate-100 bg-slate-50/60">
              <tr>
                <th className="px-5 py-2 font-medium w-10">S.N</th>
                <th className="px-3 py-2 font-medium">Amount</th>
                <th className="px-3 py-2 font-medium">Category</th>
                <th className="px-3 py-2 font-medium">Note</th>
                <th className="px-5 py-2 font-medium text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recent.map((t, i) => (
                <tr key={t.id}>
                  <td className="px-5 py-2.5 text-slate-500">{i + 1}.</td>
                  <td
                    className={`px-3 py-2.5 tabular-nums font-medium ${
                      t.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {fmtCurrency(t.amount)}
                  </td>
                  <td className="px-3 py-2.5">{t.category}</td>
                  <td className="px-3 py-2.5 text-slate-500 truncate max-w-[200px]">
                    {t.note || '—'}
                  </td>
                  <td className="px-5 py-2.5 text-slate-500 text-right">{t.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
