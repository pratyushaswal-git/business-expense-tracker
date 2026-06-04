import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { activeTransactions } from '../db/db.js';
import { bucketKey, bucketLabel, totals } from '../lib/period.js';
import { fmtINR } from '../lib/format.js';
import { categoryHex } from '../lib/categoryColor.js';
import { Icon } from '../lib/icons.jsx';
import LineChart from '../components/charts/LineChart.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import HorizontalBars from '../components/charts/HorizontalBars.jsx';
import ExportModal from '../components/ExportModal.jsx';
import { Skeleton, SkeletonChartPanel, SkeletonRows } from '../components/Skeleton.jsx';

const PERIODS = [
  { key: 'monthly', gran: 'month', label: 'Monthly' },
  { key: 'quarterly', gran: 'quarter', label: 'Quarterly' },
  { key: 'yearly', gran: 'year', label: 'Yearly' },
];

const MODE_PALETTE = ['#5b5bff', '#14b87b', '#f59e0b', '#ef4d65'];

function topCategories(transactions, type, limit = 6) {
  const map = new Map();
  for (const t of transactions) {
    if (t.type !== type) continue;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return [...map.entries()]
    .map(([name, value]) => ({ label: name, value, color: categoryHex(name) }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export default function Reports() {
  const [period, setPeriod] = useState('monthly');
  const [exportOpen, setExportOpen] = useState(false);
  // No `[]` default so we can branch on undefined for cold-load skeletons.
  const transactions = useLiveQuery(() => activeTransactions().toArray(), []);

  const gran = PERIODS.find((p) => p.key === period).gran;

  const buckets = useMemo(() => {
    if (!transactions) return [];
    const map = new Map();
    transactions.forEach((t) => {
      const k = bucketKey(t.date, gran);
      if (!map.has(k)) map.set(k, { key: k, income: 0, expense: 0 });
      map.get(k)[t.type] += t.amount;
    });
    return [...map.values()]
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((b) => ({ ...b, label: bucketLabel(b.key, gran), net: b.income - b.expense }));
  }, [transactions, gran]);

  const topExpense = useMemo(() => transactions ? topCategories(transactions, 'expense') : [], [transactions]);
  const topIncome = useMemo(() => transactions ? topCategories(transactions, 'income') : [], [transactions]);

  const modeBreakdown = useMemo(() => {
    if (!transactions) return [];
    const map = new Map();
    transactions.forEach((t) => {
      if (t.type !== 'expense') return;
      const m = t.mode || 'Cash';
      map.set(m, (map.get(m) || 0) + t.amount);
    });
    return [...map.entries()].map(([label, value], i) => ({ label, value, color: MODE_PALETTE[i % MODE_PALETTE.length] }));
  }, [transactions]);

  const trendSeries = [
    { label: 'Income', color: '#14b87b', data: buckets.map((b) => ({ x: b.label, y: b.income })) },
    { label: 'Expense', color: '#ef4d65', data: buckets.map((b) => ({ x: b.label, y: b.expense })) },
  ];

  const grand = useMemo(() => transactions ? totals(transactions) : { income: 0, expense: 0, net: 0 }, [transactions]);

  if (transactions === undefined) {
    return (
      <div className="page">
        <div className="row-2">
          <SkeletonChartPanel height={300} />
          <div className="card">
            <div className="card-header"><Skeleton width={160} height={16} /></div>
            <div style={{ display: 'grid', gap: 14 }}>
              <Skeleton width="100%" height={68} radius={14} />
              <Skeleton width="100%" height={68} radius={14} />
              <Skeleton width="100%" height={68} radius={14} />
            </div>
          </div>
        </div>
        <div className="row-2">
          <SkeletonChartPanel height={220} />
          <SkeletonChartPanel height={220} />
        </div>
        <div className="card">
          <div className="card-header"><Skeleton width={180} height={16} /></div>
          <table className="txn-table"><tbody><SkeletonRows rows={5} cols={4} /></tbody></table>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <Icon name="chart" size={16} />
              </div>
              Income vs Expense
            </div>
            <div className="card-actions">
              <div className="type-toggle">
                {PERIODS.map((p) => (
                  <button key={p.key} className={period === p.key ? 'active' : ''} onClick={() => setPeriod(p.key)}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <LineChart series={trendSeries} height={300} />
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                <Icon name="wallet" size={16} />
              </div>
              Totals (all-time)
            </div>
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ padding: 16, borderRadius: 14, background: 'var(--grad-balance)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Total Income</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{fmtINR(grand.income)}</div>
            </div>
            <div style={{ padding: 16, borderRadius: 14, background: 'var(--grad-expense)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Total Expense</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>{fmtINR(grand.expense)}</div>
            </div>
            <div style={{ padding: 16, borderRadius: 14, background: 'var(--grad-net)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>Net Profit</div>
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4, color: grand.net >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {grand.net >= 0 ? '' : '-'}{fmtINR(Math.abs(grand.net))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                <Icon name="trendDown" size={16} />
              </div>
              Top Expense Categories
            </div>
          </div>
          <HorizontalBars data={topExpense} />
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <Icon name="trendUp" size={16} />
              </div>
              Top Income Sources
            </div>
          </div>
          <HorizontalBars data={topIncome} />
        </div>
      </div>

      <div className="row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
                <Icon name="pie" size={16} />
              </div>
              Spend by Payment Mode
            </div>
          </div>
          {modeBreakdown.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '24px 0' }}>No expense data yet.</div>
          ) : (
            <div className="donut-row">
              <DonutChart data={modeBreakdown} size={180} thickness={26} />
              <div className="donut-legend">
                {modeBreakdown.map((c) => (
                  <div className="legend-row" key={c.label}>
                    <span className="legend-bar" style={{ background: c.color }} />
                    <span className="legend-name">{c.label}</span>
                    <span className="legend-value">{fmtINR(c.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon"><Icon name="download" size={16} /></div>
              Export CSV
            </div>
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 14 }}>
            Download a multi-sheet style CSV bundling income &amp; expense rows, broken down by your chosen period.
          </div>
          <button className="btn btn-primary" onClick={() => setExportOpen(true)}>
            <Icon name="download" size={14} strokeWidth={2.4} /> Export report
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon"><Icon name="chartBar" size={16} /></div>
            {PERIODS.find((p) => p.key === period).label} Totals
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="txn-table">
            <thead>
              <tr>
                <th>{gran === 'year' ? 'Year' : gran === 'quarter' ? 'Quarter' : 'Month'}</th>
                <th style={{ textAlign: 'right' }}>Income</th>
                <th style={{ textAlign: 'right' }}>Expense</th>
                <th style={{ textAlign: 'right' }}>Net</th>
              </tr>
            </thead>
            <tbody>
              {buckets.slice().reverse().map((b) => (
                <tr key={b.key}>
                  <td style={{ fontWeight: 600 }}>{b.label}</td>
                  <td style={{ textAlign: 'right' }}><span className="amount-income">+ {fmtINR(b.income)}</span></td>
                  <td style={{ textAlign: 'right' }}><span className="amount-expense">{fmtINR(b.expense)}</span></td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: b.net >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {b.net >= 0 ? '' : '-'}{fmtINR(Math.abs(b.net))}
                  </td>
                </tr>
              ))}
              {buckets.length === 0 && (
                <tr><td colSpan="4" style={{ color: 'var(--text-muted)' }}>No data yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} transactions={transactions} />
    </div>
  );
}
