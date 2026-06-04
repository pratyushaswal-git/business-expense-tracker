import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';

/**
 * All active budgets for the business, sorted A-Z by category name.
 * Returns [] while loading or when businessId is missing.
 */
export function useBudgets(businessId) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const rows = await db.budgets.where('businessId').equals(businessId).toArray();
      return rows.sort((a, b) => a.categoryName.localeCompare(b.categoryName));
    },
    [businessId],
  );
}

export async function setBudget(businessId, categoryName, amount) {
  const rows = await db.budgets
    .where('businessId').equals(businessId)
    .filter((b) => b.categoryName === categoryName)
    .toArray();
  if (rows.length > 0) {
    await db.budgets.update(rows[0].id, { amount: Number(amount) || 0 });
    return rows[0].id;
  }
  return db.budgets.add({
    businessId,
    categoryName,
    amount: Number(amount) || 0,
    period: 'monthly',
    createdAt: Date.now(),
  });
}

export async function deleteBudget(id) {
  await db.budgets.delete(id);
}

/**
 * Compute spend / budget / pct for a single budget against a month's transactions.
 * Pure — takes the rows already loaded by the caller (no extra Dexie roundtrip).
 */
export function budgetStatus(budget, transactions, monthKey) {
  const spent = transactions
    .filter((t) => t.type === 'expense' && t.category === budget.categoryName && t.date.startsWith(monthKey))
    .reduce((s, t) => s + t.amount, 0);
  const amount = Number(budget.amount) || 0;
  const pct = amount > 0 ? spent / amount : 0;
  return { spent, amount, pct };
}
