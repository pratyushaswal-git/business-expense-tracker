import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, LOCAL_USER_ID } from '../db/db.js';
import { sanitizeText } from '../lib/sanitize.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function TransactionForm() {
  const [date, setDate] = useState(today());
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [flash, setFlash] = useState('');

  const categories = useLiveQuery(
    () => db.categories.where('type').equals(type).toArray(),
    [type],
    [],
  );

  const categoryOptions = useMemo(
    () => categories.map((c) => c.name).sort(),
    [categories],
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const cleanCategory = sanitizeText(category);
    const cleanNote = sanitizeText(note);
    const numericAmount = Number(amount);

    if (!date) return setError('Date is required.');
    if (!cleanCategory) return setError('Category is required.');
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return setError('Amount must be greater than 0.');
    }

    setAmount('');
    setNote('');
    setFlash('Saved');
    setTimeout(() => setFlash(''), 1200);

    try {
      await db.transactions.add({
        date,
        type,
        category: cleanCategory,
        amount: numericAmount,
        note: cleanNote,
        userId: LOCAL_USER_ID,
        createdAt: Date.now(),
      });
    } catch {
      setError('Could not save transaction.');
      setFlash('');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl2 shadow-card p-5 space-y-3 h-fit"
    >
      <h2 className="font-semibold">Add transaction</h2>

      <div>
        <label className="block text-xs uppercase tracking-wide text-slate-500 mb-1">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400"
        />
      </div>

      <div>
        <span className="block text-xs uppercase tracking-wide text-slate-500 mb-1">
          Type
        </span>
        <div className="grid grid-cols-2 gap-2">
          {['expense', 'income'].map((t) => (
            <label
              key={t}
              className={`text-center text-sm border rounded-lg py-2 cursor-pointer capitalize transition-colors ${
                type === t
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => {
                  setType(t);
                  setCategory('');
                }}
                className="sr-only"
              />
              {t}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wide text-slate-500 mb-1">
          Category
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400"
        >
          <option value="">Select…</option>
          {categoryOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wide text-slate-500 mb-1">
          Amount
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border border-slate-200 rounded-lg pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400"
            placeholder="0.00"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wide text-slate-500 mb-1">
          Note (optional)
        </label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={200}
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200 focus:border-brand-400"
        />
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="flex items-center gap-3 pt-1">
        <button
          type="submit"
          className="bg-brand-600 text-white text-sm rounded-lg px-4 py-2 hover:bg-brand-700"
        >
          Add transaction
        </button>
        {flash && <span className="text-sm text-emerald-600">{flash}</span>}
      </div>
    </form>
  );
}
