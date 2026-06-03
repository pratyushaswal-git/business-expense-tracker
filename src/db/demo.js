import { db, LOCAL_USER_ID, MODES } from './db.js';
import { seedCategoriesIfEmpty } from './seed.js';
import { getBusiness } from '../hooks/useBusiness.js';
import { getDefaultAccountId } from '../hooks/useAccounts.js';

// Deterministic PRNG so the demo dataset is the same each time.
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const INCOME_BUCKETS = [
  { category: 'Sales', notes: ['Client invoice', 'Order #2391', 'Order #2407', 'Retainer'], range: [25000, 90000] },
  { category: 'Consulting', notes: ['Workshop', 'Advisory call', 'Audit', 'Roadmap session'], range: [10000, 45000] },
  { category: 'Other Income', notes: ['Refund', 'Cashback', 'Interest'], range: [200, 3000] },
];

const EXPENSE_BUCKETS = [
  { category: 'Software', notes: ['Figma', 'GitHub', 'Notion', 'Vercel', 'Linear', 'AWS'], range: [400, 6000] },
  { category: 'Travel', notes: ['Cab', 'Train', 'Flight', 'Hotel'], range: [300, 18000] },
  { category: 'Meals', notes: ['Lunch', 'Team dinner', 'Coffee', 'Snacks'], range: [150, 2500] },
  { category: 'Marketing', notes: ['Ads', 'Landing page', 'Influencer post', 'Print collateral'], range: [2000, 25000] },
  { category: 'Office', notes: ['Stationery', 'Co-working', 'Internet', 'Repairs'], range: [500, 9000] },
];

function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}

function randAmount(rand, [min, max]) {
  return Math.round((min + rand() * (max - min)) * 100) / 100;
}

function dateNDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function generateDemoTransactions({ accountId = null } = {}) {
  const rand = mulberry32(42);
  const rows = [];

  // ~6 months of data, denser near "now".
  for (let day = 0; day < 180; day++) {
    // 0–3 transactions per day, weighted toward 1
    const count = Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const isIncome = rand() < 0.18; // ~18% income
      const bucket = pick(rand, isIncome ? INCOME_BUCKETS : EXPENSE_BUCKETS);
      rows.push({
        date: dateNDaysAgo(day),
        type: isIncome ? 'income' : 'expense',
        category: bucket.category,
        amount: randAmount(rand, bucket.range),
        note: pick(rand, bucket.notes),
        mode: pick(rand, MODES),
        accountId,
        userId: LOCAL_USER_ID,
        createdAt: Date.now() - day * 86400_000 + i,
      });
    }
  }
  return rows;
}

export async function loadDemoData() {
  await seedCategoriesIfEmpty();
  const biz = await getBusiness();
  const accountId = biz ? await getDefaultAccountId(biz.id) : null;
  const rows = generateDemoTransactions({ accountId });
  await db.transaction('rw', db.transactions, async () => {
    await db.transactions.clear();
    await db.transactions.bulkAdd(rows);
  });
  return rows.length;
}
