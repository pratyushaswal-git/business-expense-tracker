// Section-style CSV export: bundles INCOME / EXPENSE / SUMMARY sections,
// grouped by the chosen granularity (monthly | quarterly | yearly).

import { bucketKey, bucketLabel } from './period.js';
import { downloadCSV } from './csv.js';

const GRAN_MAP = { monthly: 'month', quarterly: 'quarter', yearly: 'year' };

function esc(v) {
  if (v == null) return '';
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function row(cells) {
  return cells.map(esc).join(',');
}

export function buildSectionCSV(transactions, granularity = 'monthly') {
  const g = GRAN_MAP[granularity] || 'month';
  const periodOf = (t) => bucketLabel(bucketKey(t.date, g), g);
  const txns = [...transactions].sort((a, b) => a.date.localeCompare(b.date));
  const header = ['Period', 'Date', 'Category', 'Sub-category', 'Mode', 'Amount'];
  const lines = [];

  lines.push('=== INCOME ===');
  lines.push(row(header));
  txns.filter((t) => t.type === 'income').forEach((t) => {
    lines.push(row([periodOf(t), t.date, t.category, t.note || '', t.mode || 'Cash', t.amount]));
  });
  lines.push('');

  lines.push('=== EXPENSE ===');
  lines.push(row(header));
  txns.filter((t) => t.type === 'expense').forEach((t) => {
    lines.push(row([periodOf(t), t.date, t.category, t.note || '', t.mode || 'Cash', t.amount]));
  });
  lines.push('');

  lines.push('=== SUMMARY ===');
  lines.push(row(['Period', 'Income', 'Expense', 'Net']));
  const map = new Map();
  txns.forEach((t) => {
    const k = bucketKey(t.date, g);
    if (!map.has(k)) map.set(k, { inc: 0, exp: 0 });
    map.get(k)[t.type === 'income' ? 'inc' : 'exp'] += t.amount;
  });
  Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0])).forEach(([k, v]) => {
    lines.push(row([bucketLabel(k, g), v.inc, v.exp, v.inc - v.exp]));
  });

  return lines.join('\r\n');
}

export function exportSectionCSV(transactions, granularity = 'monthly') {
  const csv = buildSectionCSV(transactions, granularity);
  const today = new Date().toISOString().slice(0, 10);
  downloadCSV(`expense-report-${granularity}-${today}.csv`, csv);
}
