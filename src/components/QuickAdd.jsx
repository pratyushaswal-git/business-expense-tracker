import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { parseQuickAdd } from '../lib/quickAdd.js';
import { db, LOCAL_USER_ID } from '../db/db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { useCategories } from '../hooks/useCategories.js';
import { useBusiness } from '../hooks/useBusiness.js';
import { getDefaultAccountId } from '../hooks/useAccounts.js';
import { fmtINR } from '../lib/format.js';
import { useSafeWrite } from '../lib/safeWrite.js';

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Single-line transaction entry.
 *
 * Examples:
 *   "1200 lunch food cash"            → expense, ₹1200, Food, Cash, note "lunch"
 *   "+50000 invoice consulting bank"  → income, ₹50000, Consulting, Bank, note "invoice"
 *   "1.2k figma software upi"         → expense, ₹1200, Software, UPI, note "figma"
 *
 * On ambiguity (missing amount or no category match), opens the full modal pre-filled
 * via the `onNeedsModal({ amount, type, category, mode, note })` callback.
 */
export default function QuickAdd({ onNeedsModal }) {
  const categories = useCategories();
  const business = useBusiness();
  const safeWrite = useSafeWrite();
  const [value, setValue] = useState('');
  const [preview, setPreview] = useState(null);

  function update(v) {
    setValue(v);
    if (!v.trim()) { setPreview(null); return; }
    setPreview(parseQuickAdd(v, categories));
  }

  async function submit(e) {
    e.preventDefault();
    if (!value.trim()) return;
    const parsed = parseQuickAdd(value, categories);
    if (parsed.needsModal) {
      onNeedsModal?.({
        amount: parsed.amount != null ? String(parsed.amount) : '',
        type: parsed.type,
        category: parsed.category || '',
        mode: parsed.mode,
        note: parsed.note,
      });
      setValue('');
      setPreview(null);
      return;
    }
    const accountId = business ? await getDefaultAccountId(business.id) : null;
    try {
      await safeWrite(
        () => db.transactions.add({
          date: today(),
          type: parsed.type,
          category: parsed.category,
          amount: parsed.amount,
          note: sanitizeText(parsed.note),
          mode: parsed.mode,
          accountId,
          userId: LOCAL_USER_ID,
          createdAt: Date.now(),
        }),
        {
          success: {
            title: `${parsed.type === 'income' ? 'Income' : 'Expense'} added`,
            description: `${parsed.category} · ${fmtINR(parsed.amount)} · ${parsed.mode}`,
          },
          error: { title: 'Could not save transaction' },
        },
      );
      setValue('');
      setPreview(null);
    } catch {
      // keep the input populated so the user can adjust and retry
    }
  }

  return (
    <form className="quickadd" onSubmit={submit}>
      <div className="quickadd-input">
        <Icon name="plus" size={14} strokeWidth={2.4} />
        <input
          type="text"
          placeholder={'Quick add — e.g. "1200 lunch food cash" or "+50000 invoice consulting bank"'}
          value={value}
          onChange={(e) => update(e.target.value)}
          aria-label="Quick add transaction"
        />
        <kbd className="kbd">↵</kbd>
      </div>
      {preview && (
        <div className="quickadd-preview" aria-live="polite">
          {preview.amount != null
            ? <>
                <span className={`chip ${preview.type === 'income' ? 'success' : 'danger'}`}>
                  {preview.type === 'income' ? 'Income' : 'Expense'}
                </span>
                <span className="chip">{fmtINR(preview.amount)}</span>
                {preview.category
                  ? <span className="chip brand">{preview.category}</span>
                  : <span className="chip" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
                      Pick category in modal
                    </span>}
                <span className="chip">{preview.mode}</span>
                {preview.note && <span className="chip">“{preview.note}”</span>}
              </>
            : <span className="chip" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
                Type an amount, e.g. <strong>&nbsp;1200&nbsp;</strong>
              </span>}
        </div>
      )}
    </form>
  );
}
