import Dexie from 'dexie';

export const db = new Dexie('expense-tracker');

// Expose the Dexie instance on `window.db` in dev so test scripts /
// the browser console can inspect counts and run ad-hoc queries.
// Tree-shaken out of the production bundle by Vite (import.meta.env.DEV === false).
if (import.meta.env.DEV && typeof window !== 'undefined') {
  window.db = db;
}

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

// v4 — add `businesses` table for onboarding (name, persona, GST opt-in, state).
// Auto-stub a business row for existing users so they don't re-onboard.
db.version(4)
  .stores({
    transactions: '++id, date, type, category, amount, userId, mode, deletedAt',
    categories: '++id, name, type, userId',
    businesses: '++id, userId',
  })
  .upgrade(async (tx) => {
    const catCount = await tx.table('categories').count();
    if (catCount === 0) return; // brand-new user — wizard will create one
    const existing = await tx.table('businesses').toArray();
    if (existing.length > 0) return; // shouldn't happen but safe
    await tx.table('businesses').add({
      userId: 'local',
      name: 'My Business',
      persona: 'custom',
      stateCode: '',
      gstEnabled: false,
      gstin: null,
      currency: 'INR',
      fyStartMonth: 4,
      onboardedAt: Date.now(),
    });
  });

// v5 — add `accounts` table (multi-account ledger, opt-in).
//   - Every business has at least one "Primary" account (auto-seeded).
//   - Transactions reference an `accountId`. UI only shows the picker when
//     `business.multiAccountEnabled` is true; otherwise everything implicitly
//     goes into the default account.
db.version(5)
  .stores({
    transactions: '++id, date, type, category, amount, userId, mode, deletedAt, accountId',
    categories: '++id, name, type, userId',
    businesses: '++id, userId',
    accounts: '++id, businessId',
  })
  .upgrade(async (tx) => {
    const businesses = await tx.table('businesses').toArray();
    if (businesses.length === 0) return; // brand-new user — onboarding will create both
    const accountsTable = tx.table('accounts');
    const txTable = tx.table('transactions');

    for (const biz of businesses) {
      const have = await accountsTable.where('businessId').equals(biz.id).count();
      if (have > 0) continue;
      const accountId = await accountsTable.add({
        businessId: biz.id,
        name: 'Primary',
        kind: 'bank',
        openingBalance: 0,
        archived: false,
        createdAt: Date.now(),
      });
      // Backfill: every existing transaction belongs to the default account.
      await txTable.toCollection().modify((t) => {
        if (!t.accountId) t.accountId = accountId;
      });
    }
  });

// v6 — add `parties` table (clients & vendors). Transactions optionally link
// via partyId. Also adds optional unindexed `tags`, `gstRate`, `partyGstin`,
// `hsnSac`, `invoiceNo`, `isGstClaimable` fields — no migration needed for
// those since Dexie schema only declares indexes.
db.version(6).stores({
  transactions: '++id, date, type, category, amount, userId, mode, deletedAt, accountId, partyId',
  categories: '++id, name, type, userId',
  businesses: '++id, userId',
  accounts: '++id, businessId',
  parties: '++id, businessId, kind',
});

// v7 — add `recurring_rules` (subscriptions, rent, salaries) and `budgets`
// (per-category monthly caps) tables. Both are scoped to a business. No
// upgrade hook needed — both are new tables, no existing rows to migrate.
db.version(7).stores({
  transactions: '++id, date, type, category, amount, userId, mode, deletedAt, accountId, partyId',
  categories: '++id, name, type, userId',
  businesses: '++id, userId',
  accounts: '++id, businessId',
  parties: '++id, businessId, kind',
  recurring_rules: '++id, businessId, active, nextRunAt',
  budgets: '++id, businessId, categoryName',
});

export const LOCAL_USER_ID = 'local';

export const MODES = ['UPI', 'Card', 'Bank', 'Cash'];

export const ACCOUNT_KINDS = [
  { key: 'bank',   label: 'Bank account', icon: 'wallet' },
  { key: 'cash',   label: 'Cash',         icon: 'wallet' },
  { key: 'upi',    label: 'UPI wallet',   icon: 'wallet' },
  { key: 'card',   label: 'Credit card',  icon: 'wallet' },
  { key: 'wallet', label: 'Other wallet', icon: 'wallet' },
];

// Indian GST rates (slabs); 0 = exempt / nil-rated.
export const GST_RATES = [0, 5, 12, 18, 28];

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
