import { totals, currentMonthKey, previousMonthKey } from './period.js';
import { fmtINR } from './format.js';

/**
 * Build a list of dashboard alerts from the active transactions.
 * Pure function — no side effects. Returns [] when there's nothing notable.
 *
 * Alert shape: { id, tone, icon, title, message }
 *   tone: 'info' | 'success' | 'warning' | 'danger'
 *   id   : stable, includes month so dismissal carries across days but not months
 */
export function computeAlerts(transactions, now = new Date()) {
  if (!transactions || transactions.length === 0) return [];
  const alerts = [];
  const thisMonth = currentMonthKey();
  const prevMonth = previousMonthKey();

  const cur = totals(transactions, (t) => t.date.startsWith(thisMonth));
  const prev = totals(transactions, (t) => t.date.startsWith(prevMonth));

  // 1. Spending spike: this month's expense > 130% of last month's, and prev was non-trivial.
  if (prev.expense >= 1000 && cur.expense > prev.expense * 1.3) {
    const pct = Math.round((cur.expense / prev.expense - 1) * 100);
    alerts.push({
      id: `spike-${thisMonth}`,
      tone: 'warning',
      icon: 'trendUp',
      title: `Spending up ${pct}% vs last month`,
      message: `${fmtINR(cur.expense)} so far this month, up from ${fmtINR(prev.expense)} last month.`,
    });
  }

  // 2. Healthy profit: this month is profitable AND net > 20% of income.
  if (cur.income > 0 && cur.net > 0 && cur.net > cur.income * 0.2) {
    const pct = Math.round((cur.net / cur.income) * 100);
    alerts.push({
      id: `profit-${thisMonth}`,
      tone: 'success',
      icon: 'trendUp',
      title: `Healthy ${pct}% profit margin this month`,
      message: `Net ${fmtINR(cur.net)} on ${fmtINR(cur.income)} income.`,
    });
  }

  // 3. Loss alert: net is negative this month.
  if (cur.income > 0 && cur.net < 0) {
    alerts.push({
      id: `loss-${thisMonth}`,
      tone: 'danger',
      icon: 'trendDown',
      title: 'Running at a loss this month',
      message: `Expenses (${fmtINR(cur.expense)}) exceed income (${fmtINR(cur.income)}) by ${fmtINR(-cur.net)}.`,
    });
  }

  // 4. Idle alert: no transaction in the last 7+ days.
  const sorted = [...transactions].sort((a, b) => (a.date > b.date ? -1 : 1));
  const lastDate = new Date(sorted[0].date);
  const daysSince = Math.floor((now - lastDate) / 86_400_000);
  if (daysSince >= 7) {
    alerts.push({
      id: `idle-${sorted[0].date}`,
      tone: 'info',
      icon: 'clock',
      title: `No transactions in ${daysSince} days`,
      message: 'Stay on top of your books — add any recent entries.',
    });
  }

  // 5. Category overspend: any expense category > 150% of last month's same category (min ₹1000 baseline).
  const catCur = new Map();
  const catPrev = new Map();
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    if (t.date.startsWith(thisMonth)) catCur.set(t.category, (catCur.get(t.category) || 0) + t.amount);
    else if (t.date.startsWith(prevMonth)) catPrev.set(t.category, (catPrev.get(t.category) || 0) + t.amount);
  }
  const overspends = [];
  for (const [cat, val] of catCur) {
    const prevVal = catPrev.get(cat) || 0;
    if (prevVal >= 1000 && val > prevVal * 1.5) {
      overspends.push({ cat, val, prevVal, mult: val / prevVal });
    }
  }
  overspends.sort((a, b) => b.mult - a.mult);
  const top = overspends[0];
  if (top) {
    const pct = Math.round((top.mult - 1) * 100);
    alerts.push({
      id: `cat-${thisMonth}-${top.cat}`,
      tone: 'danger',
      icon: 'alert',
      title: `${top.cat} spending up ${pct}%`,
      message: `${fmtINR(top.val)} so far this month vs ${fmtINR(top.prevVal)} all of last month.`,
    });
  }

  return alerts;
}
