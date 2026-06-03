import Dexie from 'dexie';

export const db = new Dexie('expense-tracker');

db.version(1).stores({
  transactions: '++id, date, type, category, amount, userId',
  categories: '++id, name, type, userId',
});

// v2 — add payment `mode` to transactions; backfill existing rows with 'Cash'.
db.version(2)
  .stores({
    transactions: '++id, date, type, category, amount, userId, mode',
    categories: '++id, name, type, userId',
  })
  .upgrade((tx) =>
    tx.table('transactions').toCollection().modify((t) => {
      if (!t.mode) t.mode = 'Cash';
    }),
  );

// v3 — add `deletedAt` (Unix ms) to transactions for soft-delete + 30-day trash.
// Rows are considered active when deletedAt is null/undefined.
// Existing rows: nothing to backfill — undefined means active.
db.version(3).stores({
  transactions: '++id, date, type, category, amount, userId, mode, deletedAt',
  categories: '++id, name, type, userId',
});

export const LOCAL_USER_ID = 'local';

export const MODES = ['UPI', 'Card', 'Bank', 'Cash'];

// ---------- soft-delete helpers ----------

export const TRASH_RETENTION_DAYS = 30;

/** Returns a Dexie query of active (not-soft-deleted) transactions, newest first. */
export function activeTransactions() {
  return db.transactions
    .orderBy('date')
    .reverse()
    .filter((t) => !t.deletedAt);
}

/** Returns a Dexie query of soft-deleted transactions, most-recently-deleted first. */
export function deletedTransactions() {
  return db.transactions
    .filter((t) => !!t.deletedAt);
}

/** Soft-delete a transaction by id. Returns the prior row for undo. */
export async function softDeleteTransaction(id) {
  const row = await db.transactions.get(id);
  if (!row) return null;
  await db.transactions.update(id, { deletedAt: Date.now() });
  return row;
}

/** Restore a soft-deleted transaction (clear deletedAt). */
export async function restoreTransaction(id) {
  await db.transactions.update(id, { deletedAt: null });
}

/** Hard delete a transaction (used from Trash UI). */
export async function permanentlyDeleteTransaction(id) {
  await db.transactions.delete(id);
}

/** Hard-delete all soft-deleted rows older than retention window. Safe to call on app open. */
export async function purgeOldTrash() {
  const cutoff = Date.now() - TRASH_RETENTION_DAYS * 86_400_000;
  const stale = await db.transactions
    .filter((t) => !!t.deletedAt && t.deletedAt < cutoff)
    .toArray();
  if (stale.length === 0) return 0;
  await db.transactions.bulkDelete(stale.map((t) => t.id));
  return stale.length;
}
