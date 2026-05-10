import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, LOCAL_USER_ID } from '../db/db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { downloadCSV, toCSV } from '../lib/csv.js';
import { seedCategoriesIfEmpty } from '../db/seed.js';
import { loadDemoData } from '../db/demo.js';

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
    <section className="space-y-6">
      <h1 className="text-xl font-semibold">Settings</h1>

      <div className="bg-white rounded-xl2 shadow-card p-5">
        <h2 className="font-semibold mb-4">Categories</h2>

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
            { title: 'Income', list: income, accent: 'emerald' },
            { title: 'Expense', list: expense, accent: 'rose' },
          ].map(({ title, list, accent }) => (
            <div key={title}>
              <h3 className="text-[11px] uppercase tracking-wider text-slate-500 mb-1.5">
                {title}
              </h3>
              {list.length === 0 ? (
                <p className="text-sm text-slate-500">None.</p>
              ) : (
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                  {list.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between px-3 py-2 text-sm"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            accent === 'emerald' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {c.name}
                      </span>
                      <button
                        onClick={() => handleDeleteCategory(c)}
                        className="text-slate-300 hover:text-rose-600 text-xs"
                        aria-label="Delete"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl2 shadow-card p-5">
        <h2 className="font-semibold mb-2">Demo data</h2>
        <p className="text-sm text-slate-600 mb-3">
          Replace your transactions with ~6 months of realistic sample data to preview
          the dashboard and reports.
        </p>
        <div className="flex items-center gap-3">
          <button
            onClick={handleLoadDemo}
            className="bg-brand-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-brand-700"
          >
            Load demo data
          </button>
          {demoStatus && <span className="text-sm text-emerald-700">{demoStatus}</span>}
        </div>
      </div>

      <div className="bg-white rounded-xl2 shadow-card p-5">
        <h2 className="font-semibold mb-2">Export</h2>
        <p className="text-sm text-slate-600 mb-3">
          Download every transaction as CSV. Safe to run any time.
        </p>
        <button
          onClick={handleExport}
          className="bg-brand-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-brand-700"
        >
          Export CSV
        </button>
      </div>

      <div className="bg-card-expense rounded-xl2 shadow-card p-5">
        <h2 className="font-semibold text-rose-700 mb-2">Danger zone</h2>
        <p className="text-sm text-slate-600 mb-3">
          Permanently delete all transactions and categories. Default categories will be
          re-seeded.
        </p>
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
      </div>
    </section>
  );
}
