import { useEffect, useMemo, useRef, useState } from 'react';
import Modal from './Modal.jsx';
import { Icon } from '../lib/icons.jsx';
import { db, LOCAL_USER_ID, MODES, GST_RATES } from '../db/db.js';
import { useCategories } from '../hooks/useCategories.js';
import { useBusiness } from '../hooks/useBusiness.js';
import { useAccounts, getDefaultAccountId } from '../hooks/useAccounts.js';
import { useParties, getParty } from '../hooks/useParties.js';
import { sanitizeText } from '../lib/sanitize.js';
import { computeGstSplit } from '../lib/gst.js';
import { fmtINR } from '../lib/format.js';
import { useSafeWrite } from '../lib/safeWrite.js';
import TagInput from './TagInput.jsx';

const today = () => new Date().toISOString().slice(0, 10);

function emptyForm(category) {
  return {
    amount: '',
    category: category || '',
    subCategory: '',
    date: today(),
    mode: 'UPI',
    accountId: '',
    partyId: '',
    tags: [],
    gstRate: 0,
    hsnSac: '',
    invoiceNo: '',
    isGstClaimable: false,
  };
}

/**
 * `initial` optionally pre-fills fields (from QuickAdd parser):
 *   { amount, type, category, mode, note }
 */
export default function AddTransactionModal({ open, onClose, initial }) {
  const categories = useCategories();
  const business = useBusiness();
  const accounts = useAccounts(business?.id) || [];
  const multiAccount = !!business?.multiAccountEnabled && accounts.length > 1;
  const gstOn = !!business?.gstEnabled;
  const safeWrite = useSafeWrite();
  const [type, setType] = useState('expense');
  const [form, setForm] = useState(emptyForm(''));
  const [error, setError] = useState('');
  const skipTypeResetRef = useRef(false);

  // Party scope follows the transaction type — income → clients, expense → vendors.
  const partyKind = type === 'income' ? 'client' : 'vendor';
  const parties = useParties(business?.id, partyKind) || [];

  const cats = categories[type] || [];

  // Suggest existing tags as quick-adds (top 12, sorted by recency).
  const tagSuggestions = useTagSuggestions();

  // Live GST split preview.
  const gstPreview = useMemo(() => {
    if (!gstOn || !form.amount || !form.gstRate) return null;
    const partyState = form.partyId ? parties.find((p) => p.id === Number(form.partyId))?.stateCode : null;
    return computeGstSplit({
      amount: parseFloat(form.amount),
      rate: Number(form.gstRate),
      businessStateCode: business?.stateCode,
      partyStateCode: partyState,
    });
  }, [gstOn, form.amount, form.gstRate, form.partyId, parties, business]);

  useEffect(() => {
    if (open) {
      setError('');
      const defaultAccountId = accounts[0]?.id ?? '';
      if (initial) {
        const nextType = initial.type === 'income' ? 'income' : 'expense';
        skipTypeResetRef.current = true;
        setType(nextType);
        const fallbackCat = (categories[nextType] || [])[0]?.name || '';
        setForm({
          ...emptyForm(),
          amount: initial.amount ?? '',
          category: initial.category || fallbackCat,
          subCategory: initial.note || '',
          mode: initial.mode || 'UPI',
          accountId: initial.accountId ?? defaultAccountId,
        });
      } else {
        setType('expense');
        setForm({ ...emptyForm(categories.expense[0]?.name || ''), accountId: defaultAccountId });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    // Reset category + party (kind-scoped) when type changes after open.
    if (skipTypeResetRef.current) { skipTypeResetRef.current = false; return; }
    setForm((f) => ({
      ...f,
      category: (categories[type] || [])[0]?.name || '',
      partyId: '',
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type]);

  async function submit(e) {
    e.preventDefault();
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) { setError('Enter an amount greater than 0.'); return; }
    if (!form.category) { setError('Pick a category.'); return; }

    const accountId = form.accountId
      || accounts[0]?.id
      || (business ? await getDefaultAccountId(business.id) : null);

    // Snapshot the party's GSTIN on the transaction so historical reports are
    // stable even if the party's GSTIN is later edited.
    let partyGstin = null;
    if (form.partyId) {
      const p = await getParty(Number(form.partyId));
      partyGstin = p?.gstin || null;
    }

    const row = {
      date: form.date,
      type,
      category: form.category,
      amount: amt,
      note: sanitizeText(form.subCategory),
      mode: form.mode,
      accountId: accountId || null,
      partyId: form.partyId ? Number(form.partyId) : null,
      tags: form.tags || [],
      ...(gstOn && Number(form.gstRate) > 0
        ? {
            gstRate: Number(form.gstRate),
            partyGstin,
            hsnSac: sanitizeText(form.hsnSac) || null,
            invoiceNo: sanitizeText(form.invoiceNo) || null,
            isGstClaimable: type === 'expense' ? !!form.isGstClaimable : false,
          }
        : {}),
      userId: LOCAL_USER_ID,
      createdAt: Date.now(),
    };
    try {
      await safeWrite(
        () => db.transactions.add(row),
        {
          success: {
            title: `${type === 'income' ? 'Income' : 'Expense'} added`,
            description: `${form.category} · ${fmtINR(amt)}`,
          },
          error: { title: 'Could not save transaction' },
        },
      );
      onClose();
    } catch {
      // safeWrite already fired the error toast; leave the modal open so the
      // user can adjust and retry without losing what they typed.
    }
  }

  return (
    <Modal open={open} onClose={onClose} width={520}>
      <div className="modal-head">
        <div className="card-title-icon"><Icon name="plus" size={16} strokeWidth={2.4} /></div>
        <h2 className="modal-title">Add transaction</h2>
        <button className="icon-btn" onClick={onClose} style={{ marginLeft: 'auto', width: 32, height: 32 }}>
          <Icon name="x" size={16} />
        </button>
      </div>
      <div className="type-toggle" style={{ marginBottom: 16 }}>
        <button type="button" data-tone="expense" className={type === 'expense' ? 'active' : ''} onClick={() => setType('expense')}>Expense</button>
        <button type="button" data-tone="income" className={type === 'income' ? 'active' : ''} onClick={() => setType('income')}>Income</button>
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
            <label className="field-label">{type === 'income' ? 'Client' : 'Vendor'} <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span></label>
            <select
              className="input"
              value={form.partyId}
              onChange={(e) => setForm({ ...form, partyId: e.target.value })}
            >
              <option value="">—</option>
              {parties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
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
        {multiAccount && (
          <div>
            <label className="field-label">Account</label>
            <select
              className="input"
              value={form.accountId || ''}
              onChange={(e) => setForm({ ...form, accountId: Number(e.target.value) })}
            >
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="field-label">Tags <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span></label>
          <TagInput
            value={form.tags}
            onChange={(tags) => setForm({ ...form, tags })}
            suggestions={tagSuggestions}
            placeholder="e.g. project-acme, q1, reimbursable"
          />
        </div>
        {gstOn && (
          <details className="gst-section" open={Number(form.gstRate) > 0}>
            <summary>
              <Icon name="info" size={14} strokeWidth={2.4} />
              <span>GST details</span>
              {Number(form.gstRate) > 0 && <span className="chip brand">{form.gstRate}%</span>}
            </summary>
            <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
              <div className="modal-grid-2">
                <div>
                  <label className="field-label">GST rate</label>
                  <select
                    className="input"
                    value={form.gstRate}
                    onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })}
                  >
                    {GST_RATES.map((r) => <option key={r} value={r}>{r === 0 ? 'No GST' : `${r}%`}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label">HSN / SAC</label>
                  <input
                    className="input"
                    placeholder="e.g. 998314"
                    value={form.hsnSac}
                    onChange={(e) => setForm({ ...form, hsnSac: e.target.value })}
                    maxLength={10}
                  />
                </div>
              </div>
              <div className="modal-grid-2">
                <div>
                  <label className="field-label">Invoice no.</label>
                  <input
                    className="input"
                    placeholder="e.g. INV-2026-014"
                    value={form.invoiceNo}
                    onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })}
                    maxLength={40}
                  />
                </div>
                {type === 'expense' && (
                  <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={!!form.isGstClaimable}
                        onChange={(e) => setForm({ ...form, isGstClaimable: e.target.checked })}
                      />
                      Claim input tax credit
                    </label>
                  </div>
                )}
              </div>
              {gstPreview && gstPreview.gst > 0 && (
                <div className="gst-preview">
                  <div className="gst-row">
                    <span>Base value</span><strong>{fmtINR(gstPreview.base)}</strong>
                  </div>
                  {gstPreview.interstate ? (
                    <div className="gst-row">
                      <span>IGST ({form.gstRate}%)</span><strong>{fmtINR(gstPreview.igst)}</strong>
                    </div>
                  ) : (
                    <>
                      <div className="gst-row">
                        <span>CGST ({form.gstRate / 2}%)</span><strong>{fmtINR(gstPreview.cgst)}</strong>
                      </div>
                      <div className="gst-row">
                        <span>SGST ({form.gstRate / 2}%)</span><strong>{fmtINR(gstPreview.sgst)}</strong>
                      </div>
                    </>
                  )}
                  <div className="gst-row total">
                    <span>Total (you {type === 'income' ? 'receive' : 'pay'})</span>
                    <strong>{fmtINR(parseFloat(form.amount) || 0)}</strong>
                  </div>
                  <div className="hint" style={{ marginTop: 4 }}>
                    {gstPreview.interstate
                      ? 'Inter-state — full GST goes to IGST.'
                      : 'Intra-state — GST split equally between CGST and SGST.'}
                    {!form.partyId && ' Link a client/vendor to detect inter-state automatically.'}
                  </div>
                </div>
              )}
            </div>
          </details>
        )}
        {error && <div style={{ color: 'var(--danger)', fontSize: 12, fontWeight: 600 }}>{error}</div>}
        <div style={{ display: 'flex', gap: 8, marginTop: 4, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Save transaction</button>
        </div>
      </form>
    </Modal>
  );
}

// Returns up to 12 most recently used tag strings, deduped, for the suggestion strip.
function useTagSuggestions() {
  const recent = useRecentTags();
  return useMemo(() => recent.slice(0, 12), [recent]);
}

function useRecentTags() {
  const [tags, setTags] = useState([]);
  useEffect(() => {
    let alive = true;
    (async () => {
      const rows = await db.transactions
        .orderBy('date')
        .reverse()
        .limit(200)
        .toArray();
      if (!alive) return;
      const seen = new Set();
      const out = [];
      for (const r of rows) {
        for (const t of (r.tags || [])) {
          const k = t.toLowerCase();
          if (seen.has(k)) continue;
          seen.add(k);
          out.push(t);
          if (out.length >= 20) break;
        }
        if (out.length >= 20) break;
      }
      setTags(out);
    })();
    return () => { alive = false; };
  }, []);
  return tags;
}
