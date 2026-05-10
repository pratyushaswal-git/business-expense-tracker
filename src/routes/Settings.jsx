import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, LOCAL_USER_ID } from '../db/db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { downloadCSV, toCSV } from '../lib/csv.js';
import { seedCategoriesIfEmpty } from '../db/seed.js';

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

  const income = categories.filter((c) => c.type === 'income').sort((a, b) => a.name.localeCompare(b.name));
  const expense = categories.filter((c) => c.type === 'expense').sort((a, b) => a.name.localeCompare(b.name));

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
      <h1 className="text-2xl font-semibold">Settings</h1>

      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h2 className="font-medium mb-3">Categories</h2>

        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name"
            maxLength={40}
            className="flex-1 min-w-[180px] border border-slate-300 rounded-md px-2 py-1.5 text-sm"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value)}
            className="border border-slate-300 rounded-md px-2 py-1.5 text-sm bg-white"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <button
            type="submit"
            className="bg-slate-900 text-white text-sm rounded-md px-3 py-1.5 hover:bg-slate-800"
          >
            Add
          </button>
        </form>
        {catError && <p className="text-sm text-red-600 mb-3">{catError}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { title: 'Income', list: income },
            { title: 'Expense', list: expense },
          ].map(({ title, list }) => (
            <div key={title}>
              <h3 className="text-xs uppercase tracking-wide text-slate-500 mb-1">
                {title}
              </h3>
              {list.length === 0 ? (
                <p className="text-sm text-slate-500">None.</p>
              ) : (
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-md">
                  {list.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between px-3 py-1.5 text-sm"
                    >
                      <span>{c.name}</span>
                      <button
                        onClick={() => handleDeleteCategory(c)}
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
          ))}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <h2 className="font-medium mb-2">Export</h2>
        <p className="text-sm text-slate-600 mb-3">
          Download every transaction as CSV. Safe to run any time.
        </p>
        <button
          onClick={handleExport}
          className="bg-slate-900 text-white text-sm rounded-md px-3 py-1.5 hover:bg-slate-800"
        >
          Export CSV
        </button>
      </div>

      <div className="bg-white border border-rose-200 rounded-lg p-4">
        <h2 className="font-medium text-rose-700 mb-2">Danger zone</h2>
        <p className="text-sm text-slate-600 mb-3">
          Permanently delete all transactions and categories. Default categories will
          be re-seeded.
        </p>
        {!confirmClear ? (
          <button
            onClick={() => setConfirmClear(true)}
            className="border border-rose-300 text-rose-700 text-sm rounded-md px-3 py-1.5 hover:bg-rose-50"
          >
            Clear all data
          </button>
        ) : (
          <div className="space-y-2">
            <label className="block text-sm text-slate-700">
              Type <span className="font-mono font-semibold">CLEAR</span> to confirm:
            </label>
            <div className="flex gap-2">
              <input
                value={clearInput}
                onChange={(e) => setClearInput(e.target.value)}
                className="border border-slate-300 rounded-md px-2 py-1.5 text-sm"
                autoFocus
              />
              <button
                onClick={handleClearAll}
                disabled={clearInput !== 'CLEAR'}
                className="bg-rose-600 text-white text-sm rounded-md px-3 py-1.5 hover:bg-rose-700 disabled:opacity-40 disabled:cursor-not-allowed"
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
