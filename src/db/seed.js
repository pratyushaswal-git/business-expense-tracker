import { db, LOCAL_USER_ID } from './db.js';
import { personaCategories } from '../lib/personas.js';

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

/** Idempotently insert generic defaults — used as a safety net & by Clear All. */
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

/**
 * Seed the starter categories for a given persona.
 * Idempotent — won't insert duplicates.
 */
export async function seedPersonaCategories(personaKey) {
  const tpl = personaCategories(personaKey);
  await db.transaction('rw', db.categories, async () => {
    const existing = await db.categories.toArray();
    const seen = new Set(existing.map(keyOf));
    const rows = [];
    for (const name of tpl.income) {
      const row = { name, type: 'income', userId: LOCAL_USER_ID };
      if (!seen.has(keyOf(row))) rows.push(row);
    }
    for (const name of tpl.expense) {
      const row = { name, type: 'expense', userId: LOCAL_USER_ID };
      if (!seen.has(keyOf(row))) rows.push(row);
    }
    if (rows.length) await db.categories.bulkAdd(rows);
  });
}
