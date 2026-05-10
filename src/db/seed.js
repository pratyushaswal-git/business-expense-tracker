import { db, LOCAL_USER_ID } from './db.js';

const DEFAULTS = [
  { name: 'Sales', type: 'income' },
  { name: 'Consulting', type: 'income' },
  { name: 'Other Income', type: 'income' },
  { name: 'Software', type: 'expense' },
  { name: 'Travel', type: 'expense' },
  { name: 'Meals', type: 'expense' },
  { name: 'Marketing', type: 'expense' },
  { name: 'Office', type: 'expense' },
  { name: 'Other Expense', type: 'expense' },
];

export async function seedCategoriesIfEmpty() {
  const count = await db.categories.count();
  if (count > 0) return;
  await db.categories.bulkAdd(
    DEFAULTS.map((c) => ({ ...c, userId: LOCAL_USER_ID })),
  );
}
