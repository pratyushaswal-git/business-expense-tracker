import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { db } from '../db/db.js';
import {
  bucketKey,
  bucketLabel,
  fmtCurrency,
  lastNBuckets,
  totals,
} from '../lib/period.js';

const GRANULARITY_OPTIONS = [
  { key: 'month', label: 'Monthly', count: 6 },
  { key: 'quarter', label: 'Quarterly', count: 4 },
  { key: 'year', label: 'Yearly', count: 3 },
];

export default function Reports() {
  const [granularity, setGranularity] = useState('month');
  const transactions = useLiveQuery(() => db.transactions.toArray(), [], []);

  const { rows, chartData, grandTotals } = useMemo(() => {
    const opt = GRANULARITY_OPTIONS.find((o) => o.key === granularity);
    const keys = lastNBuckets(opt.count, granularity);

    const rows = keys.map((key) => {
      const t = totals(transactions, (tx) => bucketKey(tx.date, granularity) === key);
      return { key, label: bucketLabel(key, granularity), ...t };
    });

    const grand = rows.reduce(
      (acc, r) => ({
        income: acc.income + r.income,
        expense: acc.expense + r.expense,
        net: acc.net + r.net,
      }),
      { income: 0, expense: 0, net: 0 },
    );

    return {
      rows,
      chartData: rows.map((r) => ({
        label: r.label,
        Income: r.income,
        Expense: r.expense,
      })),
      grandTotals: grand,
    };
  }, [transactions, granularity]);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <div className="inline-flex bg-white border border-slate-200 rounded-md p-1">
          {GRANULARITY_OPTIONS.map((o) => (
            <button
              key={o.key}
              onClick={() => setGranularity(o.key)}
              className={`px-3 py-1 text-sm rounded ${
                granularity === o.key
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </header>

      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h2 className="font-medium mb-3">Income vs expense</h2>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#64748b" />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="#64748b"
                tickFormatter={(v) =>
                  v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
                }
              />
              <Tooltip
                formatter={(v) => fmtCurrency(v)}
                contentStyle={{ fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expense" fill="#f43f5e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <h2 className="font-medium p-4 pb-2">Totals</h2>
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-4 py-2 font-medium">Period</th>
              <th className="px-4 py-2 font-medium text-right">Income</th>
              <th className="px-4 py-2 font-medium text-right">Expense</th>
              <th className="px-4 py-2 font-medium text-right">Net</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {rows.map((r) => (
              <tr key={r.key}>
                <td className="px-4 py-2">{r.label}</td>
                <td className="px-4 py-2 text-right text-emerald-600">
                  {fmtCurrency(r.income)}
                </td>
                <td className="px-4 py-2 text-right text-rose-600">
                  {fmtCurrency(r.expense)}
                </td>
                <td
                  className={`px-4 py-2 text-right font-medium ${
                    r.net >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {fmtCurrency(r.net)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 border-t border-slate-200 tabular-nums">
            <tr>
              <td className="px-4 py-2 font-medium">Total</td>
              <td className="px-4 py-2 text-right text-emerald-700 font-medium">
                {fmtCurrency(grandTotals.income)}
              </td>
              <td className="px-4 py-2 text-right text-rose-700 font-medium">
                {fmtCurrency(grandTotals.expense)}
              </td>
              <td
                className={`px-4 py-2 text-right font-semibold ${
                  grandTotals.net >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {fmtCurrency(grandTotals.net)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
