import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, LOCAL_USER_ID } from '../db/db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { downloadCSV, toCSV } from '../lib/csv.js';
import { seedCategoriesIfEmpty } from '../db/seed.js';
import { loadDemoData } from '../db/demo.js';
import { categoryInitial, categoryStyle } from '../lib/categoryColor.js';

const CSV_COLUMNS = [
  { label: 'date', get: (r) => r.date },
  { label: 'type', get: (r) => r.type },
  { label: 'category', get: (r) => r.category },
  { label: 'amount', get: (r) => r.amount },
  { label: 'note', get: (r) => r.note ?? '' },
];

export default function Settings() {
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('expense');
  const [catError, setCatError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearInput, setClearInput] = useState('');
  const [demoStatus, setDemoStatus] = useState('');

  const income = categories
    .filter((c) => c.type === 'income')
    .sort((a, b) => a.name.localeCompare(b.name));
  const expense = categories
    .filter((c) => c.type === 'expense')
    .sort((a, b) => a.name.localeCompare(b.name));

  async function handleAddCategory(e) {
    e.preventDefault();
    setCatError('');
    const clean = sanitizeText(newName);
    if (!clean) return setCatError('Name is required.');
    const dupe = categories.some(
      (c) => c.type === newType && c.name.toLowerCase() === clean.toLowerCase(),
    );
    if (dupe) return setCatError('That category already exists.');
    await db.categories.add({ name: clean, type: newType, userId: LOCAL_USER_ID });
    setNewName('');
  }

  async function handleDeleteCategory(cat) {
    const used = await db.transactions
      .where('category')
      .equals(cat.name)
      .filter((t) => t.type === cat.type)
      .count();
    const msg = used
      ? `"${cat.name}" is used by ${used} transaction${used === 1 ? '' : 's'}. Delete the category anyway? Existing transactions will keep the name.`
      : `Delete category "${cat.name}"?`;
    if (!window.confirm(msg)) return;
    await db.categories.delete(cat.id);
  }

  async function handleExport() {
    const rows = await db.transactions.orderBy('date').toArray();
    const csv = toCSV(rows, CSV_COLUMNS);
    const today = new Date().toISOString().slice(0, 10);
    downloadCSV(`expense-tracker-${today}.csv`, csv);
  }

  async function handleLoadDemo() {
    const ok = window.confirm(
      'Replace your transactions with ~6 months of sample data? This will overwrite existing transactions but keep your categories.',
    );
    if (!ok) return;
    setDemoStatus('Loading…');
    const count = await loadDemoData();
    setDemoStatus(`Loaded ${count} sample transactions.`);
    setTimeout(() => setDemoStatus(''), 3000);
  }

  async function handleClearAll() {
    if (clearInput !== 'CLEAR') return;
    await db.transaction('rw', db.transactions, db.categories, async () => {
      await db.transactions.clear();
      await db.categories.clear();
    });
    await seedCategoriesIfEmpty();
    setConfirmClear(false);
    setClearInput('');
  }

  return (
    <section className="space-y-6 max-w-4xl">
      <h1 className="text-xl font-semibold">Settings</h1>

      <Panel
        title="Categories"
        subtitle="Group income and expenses for cleaner reports."
        accent="brand"
        icon={<Icon path="M4 6h16M4 12h10M4 18h6" />}
      >
        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name"
            maxLength={40}
            className="flex-1 min-w-[180px] border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="border border-slate-200 rounded-lg px-2.5 py-2 text-sm bg-white"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <button
            type="submit"
            className="bg-brand-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-brand-700"
          >
            Add
          </button>
        </form>
        {catError && <p className="text-sm text-rose-600 mb-3">{catError}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { title: 'Income', list: income, dot: 'bg-emerald-500' },
            { title: 'Expense', list: expense, dot: 'bg-rose-500' },
          ].map(({ title, list, dot }) => (
            <div key={title}>
              <h3 className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-slate-500 mb-2">
                <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                {title}
                <span className="text-slate-400 normal-case tracking-normal">({list.length})</span>
              </h3>
              {list.length === 0 ? (
                <p className="text-sm text-slate-500">None.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {list.map((c) => {
                    const style = categoryStyle(c.name);
                    return (
                      <li
                        key={c.id}
                        className={`group inline-flex items-center gap-1.5 ${style.bg} ${style.text} rounded-full pl-1 pr-2 py-1 text-xs`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white/70 grid place-items-center font-semibold">
                          {categoryInitial(c.name)}
                        </span>
                        <span>{c.name}</span>
                        <button
                          onClick={() => handleDeleteCategory(c)}
                          className="opacity-50 hover:opacity-100 ml-0.5"
                          aria-label={`Delete ${c.name}`}
                        >
                          ✕
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Demo data"
        subtitle="Preview the dashboard with realistic sample transactions."
        accent="violet"
        icon={<Icon path="M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9zM12 7v5l3 2" />}
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleLoadDemo}
            className="bg-brand-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-brand-700"
          >
            Load demo data
          </button>
          {demoStatus && <span className="text-sm text-emerald-700">{demoStatus}</span>}
        </div>
        <p className="text-xs text-slate-500 mt-3">
          Overwrites existing transactions. Categories are preserved.
        </p>
      </Panel>

      <Panel
        title="Export"
        subtitle="Download every transaction as CSV."
        accent="emerald"
        icon={<Icon path="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" />}
      >
        <button
          onClick={handleExport}
          className="bg-slate-900 text-white text-sm rounded-lg px-4 py-2 hover:bg-slate-800 inline-flex items-center gap-2"
        >
          <Icon path="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" className="w-4 h-4" />
          Export CSV
        </button>
      </Panel>

      <Panel
        title="Danger zone"
        subtitle="Permanently delete all transactions and categories."
        accent="rose"
        icon={<Icon path="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" />}
      >
        {!confirmClear ? (
          <button
            onClick={() => setConfirmClear(true)}
            className="border border-rose-300 bg-white text-rose-700 text-sm rounded-lg px-4 py-2 hover:bg-rose-50"
          >
            Clear all data
          </button>
        ) : (
          <div className="space-y-2">
            <label className="block text-sm text-slate-700">
              Type <span className="font-mono font-semibold">CLEAR</span> to confirm:
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                value={clearInput}
                onChange={(e) => setClearInput(e.target.value)}
                className="border border-slate-300 rounded-lg px-3 py-2 text-sm"
                autoFocus
              />
              <button
                onClick={handleClearAll}
                disabled={clearInput !== 'CLEAR'}
                className="bg-rose-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Delete everything
              </button>
              <button
                onClick={() => {
                  setConfirmClear(false);
                  setClearInput('');
                }}
                className="text-sm text-slate-600 px-2"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Panel>
    </section>
  );
}

const ACCENT_CHIP = {
  brand: 'bg-brand-100 text-brand-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  violet: 'bg-violet-100 text-violet-700',
  rose: 'bg-rose-100 text-rose-700',
};

function Panel({ title, subtitle, icon, accent = 'brand', children }) {
  return (
    <div className="bg-white rounded-xl2 shadow-card overflow-hidden">
      <div className="flex items-start gap-3 p-5 pb-4">
        <span className={`w-9 h-9 rounded-lg grid place-items-center shrink-0 ${ACCENT_CHIP[accent]}`}>
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold leading-tight">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="px-5 pb-5">{children}</div>
    </div>
  );
}

function Icon({ path, className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <path d={path} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
