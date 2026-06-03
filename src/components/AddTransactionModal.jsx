import { useEffect, useRef, useState } from 'react';
import Modal from './Modal.jsx';
import { Icon } from '../lib/icons.jsx';
import { db, LOCAL_USER_ID, MODES } from '../db/db.js';
import { useCategories } from '../hooks/useCategories.js';
import { sanitizeText } from '../lib/sanitize.js';

const today = () => new Date().toISOString().slice(0, 10);

function emptyForm(category) {
  return { amount: '', category: category || '', subCategory: '', date: today(), mode: 'UPI' };
}

/**
 * `initial` optionally pre-fills fields (from QuickAdd parser):
 *   { amount, type, category, mode, note }
 */
export default function AddTransactionModal({ open, onClose, initial }) {
  const categories = useCategories();
  const [type, setType] = useState('expense');
  const [form, setForm] = useState(emptyForm(''));
  const [error, setError] = useState('');
  const skipTypeResetRef = useRef(false);

  const cats = categories[type] || [];

  useEffect(() => {
    if (open) {
      setError('');
      if (initial) {
        const nextType = initial.type === 'income' ? 'income' : 'expense';
        skipTypeResetRef.current = true;
        setType(nextType);
        const fallbackCat = (categories[nextType] || [])[0]?.name || '';
        setForm({
          amount: initial.amount ?? '',
          category: initial.category || fallbackCat,
          subCategory: initial.note || '',
          date: today(),
          mode: initial.mode || 'UPI',
        });
      } else {
        setType('expense');
        setForm(emptyForm(categories.expense[0]?.name || ''));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    // When the user changes type *after* the modal opens, default to first
    // category of that type. Skip once if we were pre-filled with a specific type.
    if (skipTypeResetRef.current) {
      skipTypeResetRef.current = false;
      return;
    }
    setForm((f) => ({ ...f, category: (categories[type] || [])[0]?.name || '' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  async function submit(e) {
    e.preventDefault();
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) {
      setError('Enter an amount greater than 0.');
      return;
    }
    if (!form.category) {
      setError('Pick a category.');
      return;
    }
    await db.transactions.add({
      date: form.date,
      type,
      category: form.category,
      amount: amt,
      note: sanitizeText(form.subCategory),
      mode: form.mode,
      userId: LOCAL_USER_ID,
      createdAt: Date.now(),
    });
    onClose();
  }

  return (
    <Modal open={open} onClose={onClose}>
      <div className="modal-head">
        <div className="card-title-icon"><Icon name="plus" size={16} strokeWidth={2.4} /></div>
        <h2 className="modal-title">Add transaction</h2>
        <button className="icon-btn" onClick={onClose} style={{ marginLeft: 'auto', width: 32, height: 32 }}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <div className="type-toggle" style={{ marginBottom: 16 }}>
        <button type="button" className={type === 'expense' ? 'active' : ''} onClick={() => setType('expense')}>Expense</button>
        <button type="button" className={type === 'income' ? 'active' : ''} onClick={() => setType('income')}>Income</button>
      </div>
      <form onSubmit={submit} style={{ display: 'grid', gap: 14 }}>
        <div>
          <label className="field-label">Amount (INR)</label>
          <input
            className="input"
            type="number"
            inputMode="decimal"
            placeholder="0.00"
            autoFocus
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            style={{ fontSize: 22, fontWeight: 700 }}
          />
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {cats.length === 0 && <option value="">No categories</option>}
              {cats.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Sub-category / Note</label>
            <input
              className="input"
              placeholder="e.g. Swiggy"
              value={form.subCategory}
              onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
              maxLength={200}
            />
          </div>
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Date</label>
            <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Payment mode</label>
            <select className="input" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              {MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>
        {error && <div style={{ color: 'var(--danger)', fontSize: 12, fontWeight: 600 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 4, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save transaction</button>
        </div>
      </form>
    </Modal>
  );
}
