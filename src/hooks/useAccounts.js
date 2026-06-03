import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';

/**
 * All non-archived accounts for the given business, ordered by id (creation order).
 * Returns undefined while loading.
 */
export function useAccounts(businessId) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const rows = await db.accounts.where('businessId').equals(businessId).toArray();
      return rows.filter((a) => !a.archived).sort((a, b) => a.id - b.id);
    },
    [businessId],
  );
}

/** All accounts (including archived) — used in the Accounts management card. */
export function useAllAccounts(businessId) {
  return useLiveQuery(
    async () => {
      if (!businessId) return [];
      const rows = await db.accounts.where('businessId').equals(businessId).toArray();
      return rows.sort((a, b) => a.id - b.id);
    },
    [businessId],
  );
}

/** Fire-and-await: the lowest-id non-archived account, used as the implicit default. */
export async function getDefaultAccountId(businessId) {
  if (!businessId) return null;
  const rows = await db.accounts.where('businessId').equals(businessId).toArray();
  const live = rows.filter((a) => !a.archived).sort((a, b) => a.id - b.id);
  return live[0]?.id ?? null;
}

export async function createAccount(businessId, { name, kind, openingBalance = 0 }) {
  return db.accounts.add({
    businessId,
    name,
    kind,
    openingBalance: Number(openingBalance) || 0,
    archived: false,
    createdAt: Date.now(),
  });
}

export async function updateAccount(id, patch) {
  await db.accounts.update(id, patch);
}

/**
 * Archive (soft-disable) an account instead of deleting it, so existing
 * transactions keep their reference intact.
 */
export async function archiveAccount(id) {
  await db.accounts.update(id, { archived: true });
}

export async function restoreAccount(id) {
  await db.accounts.update(id, { archived: false });
}

/** Compute current balance for an account = openingBalance + Σ(income − expense). */
export function accountBalance(account, transactions) {
  let sum = Number(account.openingBalance) || 0;
  for (const t of transactions) {
    if (t.accountId !== account.id) continue;
    sum += t.type === 'income' ? t.amount : -t.amount;
  }
  return sum;
}
