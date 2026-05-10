// Pure helpers for bucketing transactions and computing totals.
// Dates on transactions are ISO date strings (YYYY-MM-DD).

const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const CURRENCY = 'INR';

export function fmtCurrency(n) {
  // Hide paise unless non-zero — keeps large amounts compact (₹20,000 not ₹20,000.00).
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n || 0);
}

// Short form for tight spaces (chart legends, metric cards on small screens).
// "₹20K", "₹1.2L", "₹2.5Cr" with Indian locale.
export function fmtCurrencyCompact(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: CURRENCY,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n || 0);
}

function parseISO(d) {
  // Treat the ISO date as local — avoids TZ shifting "today" by a day.
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day);
}

export function bucketKey(dateStr, granularity) {
  const d = parseISO(dateStr);
  const y = d.getFullYear();
  if (granularity === 'year') return String(y);
  if (granularity === 'quarter') {
    const q = Math.floor(d.getMonth() / 3) + 1;
    return `${y}-Q${q}`;
  }
  // month
  return `${y}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function bucketLabel(key, granularity) {
  if (granularity === 'year') return key;
  if (granularity === 'quarter') return key; // "2026-Q1"
  const [y, m] = key.split('-');
  return `${MONTH_LABELS[Number(m) - 1]} ${y.slice(2)}`;
}

// Returns the last N period keys ending at "now", oldest first.
export function lastNBuckets(n, granularity, now = new Date()) {
  const out = [];
  if (granularity === 'year') {
    const y = now.getFullYear();
    for (let i = n - 1; i >= 0; i--) out.push(String(y - i));
    return out;
  }
  if (granularity === 'quarter') {
    const y = now.getFullYear();
    const q = Math.floor(now.getMonth() / 3) + 1;
    for (let i = n - 1; i >= 0; i--) {
      let qq = q - i;
      let yy = y;
      while (qq <= 0) { qq += 4; yy -= 1; }
      out.push(`${yy}-Q${qq}`);
    }
    return out;
  }
  // month
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return out;
}

// { income, expense, net } for a filter predicate.
export function totals(transactions, predicate = () => true) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (!predicate(t)) continue;
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'expense') expense += t.amount;
  }
  return { income, expense, net: income - expense };
}

export function currentMonthKey(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function previousMonthKey(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Sums amounts per category for transactions matching the predicate.
// Returns [{ name, value }] sorted descending, optionally truncated with "Other".
export function categoryBreakdown(transactions, predicate, topN = 5) {
  const sums = new Map();
  for (const t of transactions) {
    if (!predicate(t)) continue;
    sums.set(t.category, (sums.get(t.category) || 0) + t.amount);
  }
  const rows = [...sums.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  if (rows.length <= topN) return rows;
  const top = rows.slice(0, topN);
  const otherValue = rows.slice(topN).reduce((s, r) => s + r.value, 0);
  return [...top, { name: 'Other', value: otherValue }];
}
