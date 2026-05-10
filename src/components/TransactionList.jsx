import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import { useDebounce } from '../lib/useDebounce.js';

const fmt = (n) =>
  new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(n);

export default function TransactionList() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const debouncedType = useDebounce(typeFilter, 300);
  const debouncedCategory = useDebounce(categoryFilter, 300);

  const transactions = useLiveQuery(
    () => db.transactions.orderBy('date').reverse().toArray(),
    [],
    [],
  );
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);

  const visibleCategoryOptions = useMemo(() => {
    const names = categories
      .filter((c) => debouncedType === 'all' || c.type === debouncedType)
      .map((c) => c.name);
    return Array.from(new Set(names)).sort();
  }, [categories, debouncedType]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (debouncedType !== 'all' && t.type !== debouncedType) return false;
      if (debouncedCategory !== 'all' && t.category !== debouncedCategory) return false;
      return true;
    });
  }, [transactions, debouncedType, debouncedCategory]);

  async function handleDelete(id) {
    await db.transactions.delete(id);
  }

  return (
    <div className="bg-white border border-slate-200 rounded-lg">
      <div className="flex flex-wrap items-center gap-2 p-3 border-b border-slate-200">
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setCategoryFilter('all');
          }}
          className="border border-slate-300 rounded-md px-2 py-1 text-sm bg-white"
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-slate-300 rounded-md px-2 py-1 text-sm bg-white"
        >
          <option value="all">All categories</option>
          {visibleCategoryOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>

        <span className="ml-auto text-xs text-slate-500">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="p-6 text-sm text-slate-500 text-center">
          No transactions yet. Add one to get started.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {filtered.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="text-slate-500 w-24 shrink-0">{t.date}</span>
              <span
                className={`text-[11px] uppercase tracking-wide px-1.5 py-0.5 rounded ${
                  t.type === 'income'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {t.type}
              </span>
              <span className="flex-1 truncate">
                <span className="font-medium">{t.category}</span>
                {t.note && <span className="text-slate-500"> · {t.note}</span>}
              </span>
              <span
                className={`tabular-nums font-medium ${
                  t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {t.type === 'income' ? '+' : '-'}
                {fmt(t.amount)}
              </span>
              <button
                onClick={() => handleDelete(t.id)}
                className="text-slate-400 hover:text-rose-600 text-xs"
                aria-label="Delete"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
