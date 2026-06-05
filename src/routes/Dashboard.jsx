import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { activeTransactions } from '../db/db.js';
import { useCategories } from '../hooks/useCategories.js';
import {
  bucketKey, bucketLabel, lastNBuckets, totals,
  categoryBreakdown, currentMonthKey, previousMonthKey,
} from '../lib/period.js';
import { fmtINR, fmtDate } from '../lib/format.js';
import { categoryHex } from '../lib/categoryColor.js';
import { Icon } from '../lib/icons.jsx';
import MetricCard from '../components/MetricCard.jsx';
import BarChart from '../components/charts/BarChart.jsx';
import DonutChart from '../components/charts/DonutChart.jsx';
import EmptyState from '../components/EmptyState.jsx';
import QuickAdd from '../components/QuickAdd.jsx';
import AlertStrip from '../components/AlertStrip.jsx';
import AccountBalances from '../components/AccountBalances.jsx';
import RecurringDueWidget from '../components/RecurringDueWidget.jsx';
import BudgetsWidget from '../components/BudgetsWidget.jsx';
import { Skeleton, SkeletonMetricCards, SkeletonChartPanel, SkeletonRows } from '../components/Skeleton.jsx';
import { computeAlerts } from '../lib/alerts.js';
import { useBusiness } from '../hooks/useBusiness.js';
import { useAccounts } from '../hooks/useAccounts.js';
import { useDueRecurring, useRecurringRules } from '../hooks/useRecurring.js';
import { useBudgets } from '../hooks/useBudgets.js';
import { CategorySwatch } from '../components/TransactionsTable.jsx';

export default function Dashboard({ search = '', onAddExpense, onPrefillAdd }) {
  const business = useBusiness();
  const accounts = useAccounts(business?.id) || [];
  const dueRecurring = useDueRecurring(business?.id) || [];
  const allRecurring = useRecurringRules(business?.id) || [];
  const budgets = useBudgets(business?.id) || [];
  // Only mount AccountBalances when multi-account is opted in. Its own
  // empty state handles the "you've enabled it but only have one account" case.
  const showBalances = !!business?.multiAccountEnabled;
  // Drop the default fallback so we can distinguish "loading" (undefined)
  // from "empty" ([]) and show the right UI for each.
  const transactions = useLiveQuery(
    () => activeTransactions().toArray(),
    [],
  );
  const categories = useCategories();

  const data = useMemo(() => {
    if (!transactions) return null;
    const thisMonth = currentMonthKey();
    const prevMonth = previousMonthKey();

    const monthTotals = (key) => totals(transactions, (t) => t.date.startsWith(key));
    const cur = monthTotals(thisMonth);
    const prev = monthTotals(prevMonth);

    const balance = transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
    const prevBalance = transactions
      .filter((t) => t.date < `${thisMonth}-01`)
      .reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);

    const months = lastNBuckets(7, 'month');
    const sumBy = (key, type) =>
      transactions.reduce((s, t) => {
        if (bucketKey(t.date, 'month') !== key) return s;
        if (t.type !== type) return s;
        return s + t.amount;
      }, 0);
    const expSeries = months.map((m) => sumBy(m, 'expense'));
    const incSeries = months.map((m) => sumBy(m, 'income'));
    const netSeries = months.map((_, i) => incSeries[i] - expSeries[i]);
    const balSeries = months.map((m) =>
      transactions.reduce((s, t) =>
        bucketKey(t.date, 'month') <= m ? s + (t.type === 'income' ? t.amount : -t.amount) : s, 0));

    const barData = months.map((m, i) => ({ label: bucketLabel(m, 'month').split(' ')[0], value: expSeries[i] }));

    const topCats = categoryBreakdown(transactions, (t) => t.type === 'expense' && t.date.startsWith(thisMonth), 6)
      .map((c) => ({ label: c.name, value: c.value, color: categoryHex(c.name) }));

    return { cur, prev, balance, prevBalance, expSeries, incSeries, netSeries, balSeries, barData, topCats };
  }, [transactions]);

  const recent = useMemo(() => {
    if (!transactions) return [];
    let r = transactions;
    if (search.trim()) {
      const q = search.toLowerCase();
      r = r.filter((t) => t.category.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q));
    }
    return r.slice(0, 6);
  }, [transactions, search]);

  const alerts = useMemo(
    () => (transactions ? computeAlerts(transactions, { budgets }) : []),
    [transactions, budgets],
  );

  if (transactions === undefined) {
    return (
      <div className="page">
        <SkeletonMetricCards />
        <div className="row-2">
          <SkeletonChartPanel height={280} />
          <SkeletonChartPanel height={280} />
        </div>
        <div className="card">
          <div className="card-header"><Skeleton width={180} height={16} /></div>
          <table className="txn-table"><tbody><SkeletonRows rows={5} cols={6} /></tbody></table>
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    // First run: hero welcome card + QuickAdd above + first-run feature hints below
    // so users discover Recurring / Budgets / Multi-account from day one.
    return (
      <div className="page">
        <QuickAdd onNeedsModal={onPrefillAdd} />
        <div className="card" style={{ minHeight: 340, display: 'grid', placeItems: 'center' }}>
          <EmptyState
            icon="wallet"
            title="Welcome to your ledger"
            sub="You haven't added any transactions yet. Add your first expense or income to see your dashboard come alive."
            action={<button className="btn btn-primary" onClick={onAddExpense}><Icon name="plus" size={14} strokeWidth={2.4} /> Add transaction</button>}
          />
        </div>
        <RecurringDueWidget rules={dueRecurring} totalCount={allRecurring.length} />
        {showBalances && <AccountBalances accounts={accounts} transactions={transactions} />}
        <BudgetsWidget budgets={budgets} transactions={transactions} />
      </div>
    );
  }

  const { cur, prev, balance, prevBalance, expSeries, incSeries, netSeries, balSeries, barData, topCats } = data;

  return (
    <div className="page">
      <QuickAdd onNeedsModal={onPrefillAdd} />
      {/* Alerts before recurring: critical signals (budget exceeded, monthly loss)
          outrank the soft-amber "N due" pill for screen real estate. */}
      <AlertStrip alerts={alerts} />
      <RecurringDueWidget rules={dueRecurring} totalCount={allRecurring.length} />
      {showBalances && <AccountBalances accounts={accounts} transactions={transactions} />}
      <BudgetsWidget budgets={budgets} transactions={transactions} />
      <div className="metrics-row">
        <MetricCard kind="balance" title="Account Balance" value={balance} prevValue={prevBalance}
          sparkData={balSeries} sparkColor="#14b87b" accent="#14b87b" badge="All accounts" />
        <MetricCard kind="expense" title="Monthly Expenses" value={cur.expense} prevValue={prev.expense}
          sparkData={expSeries} sparkColor="#ef4d65" accent="#ef4d65" />
        <MetricCard kind="income" title="Monthly Income" value={cur.income} prevValue={prev.income}
          sparkData={incSeries} sparkColor="#f59e0b" accent="#f59e0b" />
        <MetricCard kind="net" title="Net Profit" value={cur.net} prevValue={prev.net}
          sparkData={netSeries} sparkColor="#5b5bff" accent="#5b5bff" badge={cur.net >= 0 ? 'On track' : 'Loss'} />
      </div>

      <div className="row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                <Icon name="chartBar" size={16} />
              </div>
              Monthly Expenses
            </div>
            <span className="chip success">
              <Icon name="trendUp" size={12} strokeWidth={2.4} />
              {prev.expense ? Math.abs(((cur.expense - prev.expense) / prev.expense) * 100).toFixed(1) : 0}% vs last month
            </span>
          </div>
          <BarChart data={barData} height={300} color="#5b5bff" softColor="rgba(91,91,255,0.18)" />
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <Icon name="pie" size={16} />
              </div>
              Top Categories
            </div>
          </div>
          {topCats.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '24px 0' }}>No expenses this month.</div>
          ) : (
            <div className="donut-row">
              <DonutChart data={topCats} size={180} thickness={26} />
              <div className="donut-legend">
                {topCats.map((c) => (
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
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon"><Icon name="list" size={16} /></div>
            Recent Transactions
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="txn-table">
            <thead>
              <tr>
                <th>S.N</th>
                <th>Date</th>
                <th>Category</th>
                <th>Sub-category</th>
                <th>Mode</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((t, i) => (
                <tr key={t.id}>
                  <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{i + 1}.</td>
                  <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{fmtDate(t.date)}</td>
                  <td>
                    <span className="txn-cat">
                      <CategorySwatch category={t.category} categories={categories} />
                      <span>{t.category}</span>
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{t.note || '—'}</td>
                  <td><span className="mode-pill">{t.mode || 'Cash'}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <span className={t.type === 'income' ? 'amount-income' : 'amount-expense'}>
                      {t.type === 'income' ? '+ ' : ''}{fmtINR(t.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
