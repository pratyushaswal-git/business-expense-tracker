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

export const LOCAL_USER_ID = 'local';

export const MODES = ['UPI', 'Card', 'Bank', 'Cash'];
