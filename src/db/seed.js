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

const keyOf = (c) => `${c.type}::${c.name}::${c.userId ?? LOCAL_USER_ID}`;

export async function seedCategoriesIfEmpty() {
  await db.transaction('rw', db.categories, async () => {
    const existing = await db.categories.toArray();

    // One-time dedupe: keep the lowest id per (type, name, userId).
    const seen = new Map();
    const dupeIds = [];
    for (const row of existing) {
      const k = keyOf(row);
      if (seen.has(k)) {
        const keptId = seen.get(k);
        dupeIds.push(row.id > keptId ? row.id : keptId);
        if (row.id < keptId) seen.set(k, row.id);
      } else {
        seen.set(k, row.id);
      }
    }
    if (dupeIds.length) await db.categories.bulkDelete(dupeIds);

    // Insert any missing defaults; existing ones are skipped.
    const toAdd = DEFAULTS
      .filter((d) => !seen.has(keyOf({ ...d, userId: LOCAL_USER_ID })))
      .map((d) => ({ ...d, userId: LOCAL_USER_ID }));
    if (toAdd.length) await db.categories.bulkAdd(toAdd);
  });
}
