import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import { useDebounce } from '../lib/useDebounce.js';
import { fmtCurrency } from '../lib/period.js';
import { categoryInitial, categoryStyle } from '../lib/categoryColor.js';

const TYPE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'income', label: 'Income' },
  { key: 'expense', label: 'Expense' },
];

export default function TransactionList() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedType = useDebounce(typeFilter, 300);
  const debouncedCategory = useDebounce(categoryFilter, 300);
  const debouncedSearch = useDebounce(search, 300);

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
    const q = debouncedSearch.trim().toLowerCase();
    return transactions.filter((t) => {
      if (debouncedType !== 'all' && t.type !== debouncedType) return false;
      if (debouncedCategory !== 'all' && t.category !== debouncedCategory) return false;
      if (q && !`${t.category} ${t.note ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [transactions, debouncedType, debouncedCategory, debouncedSearch]);

  async function handleDelete(id) {
    await db.transactions.delete(id);
  }

  return (
    <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
      <div className="p-4 border-b border-slate-100 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-slate-100 rounded-lg p-0.5">
            {TYPE_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  setTypeFilter(t.key);
                  setCategoryFilter('all');
                }}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  typeFilter === t.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-200"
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

        <div className="relative">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
               className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search category or note…"
            className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="divide-y divide-slate-100">
          {filtered.map((t) => {
            const style = categoryStyle(t.category);
            return (
              <li
                key={t.id}
                className="group flex items-center gap-3 px-4 py-3 text-sm hover:bg-slate-50 transition-colors"
              >
                <span
                  className={`w-9 h-9 rounded-full grid place-items-center font-semibold text-sm shrink-0 ${style.bg} ${style.text}`}
                >
                  {categoryInitial(t.category)}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 truncate">{t.category}</span>
                    <span
                      className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded font-medium shrink-0 ${
                        t.type === 'income'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {t.type}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {t.date}
                    {t.note ? ` · ${t.note}` : ''}
                  </div>
                </div>
                <span
                  className={`tabular-nums font-semibold whitespace-nowrap ${
                    t.type === 'income' ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                  title={fmtCurrency(t.amount)}
                >
                  {t.type === 'income' ? '+' : '-'}
                  {fmtCurrency(t.amount)}
                </span>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="text-slate-300 hover:text-rose-600 text-xs px-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Delete"
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="p-10 text-center">
      <div className="w-12 h-12 rounded-full bg-brand-50 grid place-items-center mx-auto mb-3">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
             className="w-6 h-6 text-brand-600">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
      </div>
      <p className="text-sm font-medium text-slate-900">No transactions match</p>
      <p className="text-xs text-slate-500 mt-0.5">
        Try clearing filters or add your first transaction.
      </p>
    </div>
  );
}
