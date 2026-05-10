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

    // Optimistic UI: clear form first, then persist.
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
    } catch (err) {
      setError('Could not save transaction.');
      setFlash('');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-lg p-4 space-y-3 h-fit"
    >
      <h2 className="font-medium">Add transaction</h2>

      <div>
        <label className="block text-sm text-slate-600 mb-1">Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <span className="block text-sm text-slate-600 mb-1">Type</span>
        <div className="flex gap-2">
          {['expense', 'income'].map((t) => (
            <label
              key={t}
              className={`flex-1 text-center text-sm border rounded-md py-1.5 cursor-pointer capitalize ${
                type === t
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'border-slate-300 text-slate-700'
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
        <label className="block text-sm text-slate-600 mb-1">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm bg-white"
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
        <label className="block text-sm text-slate-600 mb-1">Amount</label>
        <input
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
          placeholder="0.00"
        />
      </div>

      <div>
        <label className="block text-sm text-slate-600 mb-1">Note (optional)</label>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={200}
          className="w-full border border-slate-300 rounded-md px-2 py-1.5 text-sm"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="bg-slate-900 text-white text-sm rounded-md px-4 py-2 hover:bg-slate-800"
        >
          Add
        </button>
        {flash && <span className="text-sm text-emerald-600">{flash}</span>}
      </div>
    </form>
  );
}
