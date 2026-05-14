import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import { categoryHex } from '../lib/categoryColor.js';

// Converts the flat Dexie `categories` table into the nested shape the
// design components expect: { expense: [{name,color}], income: [{name,color}] }.
export function useCategories() {
  const rows = useLiveQuery(() => db.categories.toArray(), [], []);
  const expense = [];
  const income = [];
  for (const c of rows) {
    const entry = { name: c.name, color: categoryHex(c.name) };
    if (c.type === 'income') income.push(entry);
    else expense.push(entry);
  }
  return { expense, income };
}
