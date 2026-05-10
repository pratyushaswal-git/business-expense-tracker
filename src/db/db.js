import Dexie from 'dexie';

export const db = new Dexie('expense-tracker');

db.version(1).stores({
  transactions: '++id, date, type, category, amount, userId',
  categories: '++id, name, type, userId',
});

export const LOCAL_USER_ID = 'local';
