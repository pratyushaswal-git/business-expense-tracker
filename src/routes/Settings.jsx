import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  db, LOCAL_USER_ID,
  deletedTransactions, restoreTransaction, permanentlyDeleteTransaction,
  TRASH_RETENTION_DAYS,
} from '../db/db.js';
import { sanitizeText } from '../lib/sanitize.js';
import { seedCategoriesIfEmpty } from '../db/seed.js';
import { loadDemoData } from '../db/demo.js';
import { categoryHex } from '../lib/categoryColor.js';
import { fmtINR, fmtDate } from '../lib/format.js';
import { Icon } from '../lib/icons.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import { useDensity } from '../hooks/useDensity.jsx';
import { usePalette } from '../hooks/usePalette.jsx';
import { useBusiness, updateBusiness } from '../hooks/useBusiness.js';
import { useAllAccounts, useAccounts, createAccount, updateAccount, archiveAccount, restoreAccount } from '../hooks/useAccounts.js';
import { useAllParties, createParty, updateParty, archiveParty, restoreParty } from '../hooks/useParties.js';
import { useRecurringRules, createRecurringRule, updateRecurringRule, deleteRecurringRule, setRecurringActive } from '../hooks/useRecurring.js';
import { useBudgets, setBudget, deleteBudget } from '../hooks/useBudgets.js';
import { ACCOUNT_KINDS, MODES } from '../db/db.js';
import { activeTransactions as activeTxns } from '../db/db.js';
import { accountBalance } from '../hooks/useAccounts.js';
import { isLikelyGstin } from '../lib/gst.js';
import { CADENCE_KINDS, WEEKDAYS, MONTHS, describeCadence, todayIso } from '../lib/rrule.js';
import { PERSONAS, personaLabel } from '../lib/personas.js';
import { INDIAN_STATES, stateByCode } from '../lib/states.js';
import { useToast } from '../components/Toast.jsx';
import { useSafeWrite } from '../lib/safeWrite.js';
import { Skeleton, SkeletonRows } from '../components/Skeleton.jsx';
import { useCategories } from '../hooks/useCategories.js';
import { useConfirm } from '../components/ConfirmDialog.jsx';

export default function Settings() {
  // No `[]` default so we can show a skeleton page on cold load. Sub-components
  // mount once `categories` resolves — they manage their own loading after that.
  const categories = useLiveQuery(() => db.categories.toArray(), []);
  const trash = useLiveQuery(
    () => deletedTransactions().toArray().then((rows) =>
      rows.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0)),
    ),
    [], [],
  );
  const { theme, setTheme } = useTheme();
  const { density, setDensity } = useDensity();
  const { palette, setPalette } = usePalette();
  const business = useBusiness();
  const { toast } = useToast();
  const safeWrite = useSafeWrite();
  const confirm = useConfirm();
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('expense');
  const [catError, setCatError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearInput, setClearInput] = useState('');
  const [demoStatus, setDemoStatus] = useState('');

  async function handleRestore(t) {
    try {
      await safeWrite(
        () => restoreTransaction(t.id),
        {
          success: { title: 'Transaction restored', description: `${t.category} · ${fmtINR(t.amount)}` },
          error: { title: 'Could not restore transaction' },
        },
      );
    } catch { /* toast fired */ }
  }

  async function handlePurgeOne(t) {
    const ok = await confirm({
      title: `Delete this ${t.category} transaction permanently?`,
      message: 'This cannot be undone.',
      confirmText: 'Delete forever',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => permanentlyDeleteTransaction(t.id),
        { success: { title: 'Permanently deleted' }, error: { title: 'Could not delete' } },
      );
    } catch { /* toast fired */ }
  }

  async function handleEmptyTrash() {
    if (trash.length === 0) return;
    const ok = await confirm({
      title: `Empty Trash?`,
      message: `Permanently delete all ${trash.length} item${trash.length === 1 ? '' : 's'}. This cannot be undone.`,
      confirmText: 'Empty Trash',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => db.transactions.bulkDelete(trash.map((t) => t.id)),
        { success: { title: 'Trash emptied' }, error: { title: 'Could not empty trash' } },
      );
    } catch { /* toast fired */ }
  }

  const byType = (type) =>
    categories.filter((c) => c.type === type).sort((a, b) => a.name.localeCompare(b.name));

  async function handleAddCategory(e) {
    e.preventDefault();
    setCatError('');
    const clean = sanitizeText(newName);
    if (!clean) return setCatError('Name is required.');
    const dupe = categories.some(
      (c) => c.type === newType && c.name.toLowerCase() === clean.toLowerCase(),
    );
    if (dupe) return setCatError('That category already exists.');
    try {
      await safeWrite(
        () => db.categories.add({ name: clean, type: newType, userId: LOCAL_USER_ID }),
        { success: { title: `Added "${clean}"` }, error: { title: 'Could not add category' } },
      );
      setNewName('');
    } catch { /* toast fired */ }
  }

  async function handleDeleteCategory(cat) {
    const used = await db.transactions
      .where('category')
      .equals(cat.name)
      .filter((t) => t.type === cat.type)
      .count();
    const ok = await confirm({
      title: `Delete "${cat.name}"?`,
      message: used
        ? `${used} transaction${used === 1 ? '' : 's'} reference this category. They'll keep the name as a label, but the category will be gone.`
        : `This category isn't used by any transaction.`,
      confirmText: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => db.categories.delete(cat.id),
        { success: { title: `Removed "${cat.name}"` }, error: { title: 'Could not delete category' } },
      );
    } catch { /* toast fired */ }
  }

  async function handleLoadDemo() {
    const ok = await confirm({
      title: 'Load demo dataset?',
      message: 'Replaces your transactions with ~6 months of sample data. Your categories are kept.',
      confirmText: 'Load demo data',
    });
    if (!ok) return;
    setDemoStatus('Loading…');
    try {
      const count = await safeWrite(
        () => loadDemoData(),
        {
          success: { title: `Loaded ${0} sample transactions` },
          error: { title: 'Could not load demo data' },
          silent: true,
        },
      );
      setDemoStatus(`Loaded ${count} sample transactions.`);
      toast({ type: 'success', title: `Loaded ${count} sample transactions` });
      setTimeout(() => setDemoStatus(''), 3000);
    } catch {
      setDemoStatus('');
    }
  }

  async function handleClearAll() {
    if (clearInput !== 'CLEAR') return;
    try {
      await safeWrite(
        async () => {
          await db.transaction('rw', db.transactions, db.categories, async () => {
            await db.transactions.clear();
            await db.categories.clear();
          });
          await seedCategoriesIfEmpty();
        },
        { success: { title: 'All data cleared' }, error: { title: 'Could not clear data' } },
      );
      setConfirmClear(false);
      setClearInput('');
    } catch { /* toast fired */ }
  }

  if (categories === undefined) {
    return (
      <div className="page">
        <SettingsSkeleton />
      </div>
    );
  }

  return (
    <div className="page">
      {business && (
        <Section title="Business">
          <BusinessCard business={business} toast={toast} />
        </Section>
      )}
      {business?.multiAccountEnabled && (
        <Section title="Accounts">
          <AccountsCard businessId={business.id} toast={toast} />
        </Section>
      )}
      {business && (
        <Section title="Clients & Vendors">
          <PartiesCard businessId={business.id} toast={toast} />
        </Section>
      )}
      {business && (
        <Section title="Recurring transactions">
          <RecurringCard businessId={business.id} toast={toast} />
        </Section>
      )}
      {business && (
        <Section title="Monthly budgets">
          <BudgetsCard businessId={business.id} toast={toast} />
        </Section>
      )}
      <Section title="Categories & preferences" defaultOpen>
      <div className="row-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <div className="card-title-icon"><Icon name="settings" size={16} /></div>
              Categories
            </div>
          </div>
          <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <select className="input" style={{ width: 130 }} value={newType} onChange={(e) => setNewType(e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <input
              className="input"
              style={{ flex: '1 1 160px' }}
              placeholder="New category…"
              value={newName}
              maxLength={40}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button className="btn btn-primary" type="submit"><Icon name="plus" size={14} strokeWidth={2.4} /> Add</button>
          </form>
          {catError && <div style={{ color: 'var(--danger)', fontSize: 12, fontWeight: 600, marginBottom: 12 }}>{catError}</div>}
          <div style={{ display: 'grid', gap: 8 }}>
            {['expense', 'income'].map((typeKey) => (
              <div key={typeKey}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--text-muted)', margin: '12px 0 8px' }}>
                  {typeKey}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {byType(typeKey).length === 0 && (
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>None.</span>
                  )}
                  {byType(typeKey).map((c) => (
                    <span key={c.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: 'var(--hover-bg)', borderRadius: 999, fontSize: 13, fontWeight: 600 }}>
                      <span style={{ width: 10, height: 10, borderRadius: 3, background: categoryHex(c.name) }} />
                      {c.name}
                      <button onClick={() => handleDeleteCategory(c)} className="dot-btn" style={{ width: 20, height: 20 }} title="Remove">
                        <Icon name="x" size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-title-icon"><Icon name="wallet" size={16} /></div>
                Preferences
              </div>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Theme</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Switch between light and dark</div>
                </div>
                <div className="type-toggle">
                  <button className={theme === 'dark' ? '' : 'active'} onClick={() => setTheme('light')}>Light</button>
                  <button className={theme === 'dark' ? 'active' : ''} onClick={() => setTheme('dark')}>Dark</button>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Density</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tighter rows & padding for power users</div>
                </div>
                <div className="type-toggle">
                  <button className={density === 'compact' ? '' : 'active'} onClick={() => setDensity('comfortable')}>Comfortable</button>
                  <button className={density === 'compact' ? 'active' : ''} onClick={() => setDensity('compact')}>Compact</button>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Color palette</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Switch to an Okabe-Ito color-blind safe palette</div>
                </div>
                <div className="type-toggle">
                  <button className={palette === 'cb' ? '' : 'active'} onClick={() => setPalette('default')}>Default</button>
                  <button className={palette === 'cb' ? 'active' : ''} onClick={() => setPalette('cb')}>Color-blind</button>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>Currency</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Indian Rupees</div>
                </div>
                <span className="chip">₹ INR</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-title-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
                  <Icon name="trash" size={16} />
                </div>
                Data
              </div>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              <button className="btn btn-outline" onClick={handleLoadDemo}>
                <Icon name="upload" size={14} strokeWidth={2.4} /> Load demo data
              </button>
              {demoStatus && <span style={{ fontSize: 13, color: 'var(--success)' }}>{demoStatus}</span>}
              {!confirmClear ? (
                <button className="btn btn-danger" onClick={() => setConfirmClear(true)}>
                  <Icon name="trash" size={14} strokeWidth={2.4} /> Clear all data
                </button>
              ) : (
                <div style={{ display: 'grid', gap: 8 }}>
                  <label className="field-label" style={{ margin: 0 }}>
                    Type <strong>CLEAR</strong> to confirm:
                  </label>
                  <input
                    className="input"
                    value={clearInput}
                    onChange={(e) => setClearInput(e.target.value)}
                    autoFocus
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-danger" onClick={handleClearAll} disabled={clearInput !== 'CLEAR'}
                      style={clearInput !== 'CLEAR' ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}>
                      Delete everything
                    </button>
                    <button className="btn btn-ghost" onClick={() => { setConfirmClear(false); setClearInput(''); }}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </Section>

      <Section title="Trash" defaultOpen={false}>
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
              <Icon name="trash" size={16} />
            </div>
            Trash
          </div>
          <div className="card-actions">
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Items auto-purge after {TRASH_RETENTION_DAYS} days
            </span>
            {trash.length > 0 && (
              <button className="btn btn-ghost" onClick={handleEmptyTrash}>
                <Icon name="trash" size={14} strokeWidth={2.4} /> Empty trash
              </button>
            )}
          </div>
        </div>
        {trash.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>
            Nothing in trash. Deleted transactions appear here for {TRASH_RETENTION_DAYS} days before they're permanently removed.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="txn-table">
              <thead>
                <tr>
                  <th>Deleted</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Note</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {trash.map((t) => {
                  const daysAgo = Math.floor((Date.now() - (t.deletedAt || 0)) / 86_400_000);
                  const daysLeft = Math.max(0, TRASH_RETENTION_DAYS - daysAgo);
                  return (
                    <tr key={t.id}>
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                        {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                        <span style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)' }}>
                          {daysLeft}d left
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{fmtDate(t.date)}</td>
                      <td>
                        <span className="txn-cat">
                          <span className="swatch" style={{ background: categoryHex(t.category) }}>
                            {(t.category || '?')[0].toUpperCase()}
                          </span>
                          <span>{t.category}</span>
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{t.note || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={t.type === 'income' ? 'amount-income' : 'amount-expense'}>
                          {t.type === 'income' ? '+ ' : ''}{fmtINR(t.amount)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button className="dot-btn" title="Restore" onClick={() => handleRestore(t)}>
                          <Icon name="undo" size={14} />
                        </button>
                        <button className="dot-btn" title="Delete permanently" onClick={() => handlePurgeOne(t)}>
                          <Icon name="x" size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </Section>
    </div>
  );
}

function Section({ title, children, defaultOpen = true }) {
  return (
    <details className="settings-section" open={defaultOpen}>
      <summary className="settings-section-summary">
        <Icon name="chevronDown" size={12} strokeWidth={2.4} />
        <span>{title}</span>
      </summary>
      <div className="settings-section-body">
        {children}
      </div>
    </details>
  );
}

function BusinessCard({ business, toast }) {
  const safeWrite = useSafeWrite();
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState(() => formFromBusiness(business));

  function reset() {
    setForm(formFromBusiness(business));
    setEdit(false);
  }

  async function save() {
    const clean = sanitizeText(form.name) || 'My Business';
    const gstEnabled = !!form.gstEnabled;
    const patch = {
      name: clean,
      persona: form.persona,
      stateCode: form.stateCode,
      gstEnabled,
      gstin: gstEnabled ? form.gstin.trim().toUpperCase() : null,
      multiAccountEnabled: !!form.multiAccountEnabled,
    };
    if (gstEnabled && patch.gstin && patch.gstin.length !== 15) {
      toast({ type: 'error', title: 'GSTIN must be 15 characters' });
      return;
    }
    try {
      await safeWrite(
        () => updateBusiness(patch),
        { success: { title: 'Business updated' }, error: { title: 'Could not update business' } },
      );
      setEdit(false);
    } catch { /* toast fired */ }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Icon name="wallet" size={16} />
          </div>
          Business
        </div>
        <div className="card-actions">
          {!edit && (
            <button className="btn btn-ghost" onClick={() => setEdit(true)}>
              <Icon name="edit" size={14} strokeWidth={2.4} /> Edit
            </button>
          )}
        </div>
      </div>

      {!edit ? (
        <div className="biz-grid">
          <BizField label="Name" value={business.name || '—'} />
          <BizField label="Type" value={personaLabel(business.persona)} />
          <BizField label="State" value={stateByCode(business.stateCode)?.name || '—'} />
          <BizField
            label="GST"
            value={business.gstEnabled
              ? <span><span className="chip success">Enabled</span> <span style={{ marginLeft: 6, fontFamily: 'ui-monospace, Menlo, monospace' }}>{business.gstin || '—'}</span></span>
              : <span className="chip">Disabled</span>}
          />
          <BizField
            label="Multi-account"
            value={business.multiAccountEnabled
              ? <span className="chip brand">Enabled</span>
              : <span className="chip">Single account</span>}
          />
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          <div className="modal-grid-2">
            <div>
              <label className="field-label">Business name</label>
              <input className="input" value={form.name} maxLength={60}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="field-label">Type</label>
              <select className="input" value={form.persona} onChange={(e) => setForm({ ...form, persona: e.target.value })}>
                {PERSONAS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-grid-2">
            <div>
              <label className="field-label">State</label>
              <select className="input" value={form.stateCode} onChange={(e) => setForm({ ...form, stateCode: e.target.value })}>
                <option value="">—</option>
                {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">GST</label>
              <div className="type-toggle">
                <button type="button" className={!form.gstEnabled ? 'active' : ''} onClick={() => setForm({ ...form, gstEnabled: false })}>Disabled</button>
                <button type="button" className={form.gstEnabled ? 'active' : ''} onClick={() => setForm({ ...form, gstEnabled: true })}>Enabled</button>
              </div>
            </div>
          </div>
          {form.gstEnabled && (
            <div>
              <label className="field-label">GSTIN</label>
              <input
                className="input"
                placeholder="15-character identifier"
                value={form.gstin}
                maxLength={15}
                style={{ letterSpacing: '0.04em', textTransform: 'uppercase' }}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              />
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '6px 0' }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>Multi-account ledger</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Track multiple bank / cash accounts separately. Leave off if you only use one account.
              </div>
            </div>
            <div className="type-toggle">
              <button type="button" className={!form.multiAccountEnabled ? 'active' : ''} onClick={() => setForm({ ...form, multiAccountEnabled: false })}>Off</button>
              <button type="button" className={form.multiAccountEnabled ? 'active' : ''} onClick={() => setForm({ ...form, multiAccountEnabled: true })}>On</button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={reset}>Cancel</button>
            <button className="btn btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      )}
    </div>
  );
}

function BizField({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--text-muted)', fontWeight: 600 }}>
        {label}
      </div>
      <div style={{ marginTop: 4, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
        {value}
      </div>
    </div>
  );
}

function formFromBusiness(b) {
  return {
    name: b.name || '',
    persona: b.persona || 'custom',
    stateCode: b.stateCode || '',
    gstEnabled: !!b.gstEnabled,
    gstin: b.gstin || '',
    multiAccountEnabled: !!b.multiAccountEnabled,
  };
}

function AccountsCard({ businessId, toast }) {
  const safeWrite = useSafeWrite();
  const confirm = useConfirm();
  const accounts = useAllAccounts(businessId) || [];
  const transactions = useLiveQuery(() => activeTxns().toArray(), [], []);
  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState('bank');
  const [newOpening, setNewOpening] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', kind: 'bank', openingBalance: 0 });

  async function add(e) {
    e.preventDefault();
    const name = sanitizeText(newName);
    if (!name) return;
    if (accounts.some((a) => !a.archived && a.name.toLowerCase() === name.toLowerCase())) {
      toast({ type: 'error', title: 'An account with that name already exists.' });
      return;
    }
    try {
      await safeWrite(
        () => createAccount(businessId, { name, kind: newKind, openingBalance: parseFloat(newOpening) || 0 }),
        { success: { title: `Added ${name}` }, error: { title: 'Could not add account' } },
      );
      setNewName(''); setNewKind('bank'); setNewOpening('');
    } catch { /* toast fired */ }
  }

  function startEdit(a) {
    setEditingId(a.id);
    setEditForm({ name: a.name, kind: a.kind, openingBalance: a.openingBalance });
  }

  async function saveEdit(id) {
    const name = sanitizeText(editForm.name);
    if (!name) return;
    try {
      await safeWrite(
        () => updateAccount(id, {
          name,
          kind: editForm.kind,
          openingBalance: parseFloat(editForm.openingBalance) || 0,
        }),
        { success: { title: 'Account updated' }, error: { title: 'Could not update account' } },
      );
      setEditingId(null);
    } catch { /* toast fired */ }
  }

  async function handleArchive(a) {
    const live = accounts.filter((x) => !x.archived);
    if (live.length <= 1) {
      toast({ type: 'error', title: 'You need at least one active account.' });
      return;
    }
    const ok = await confirm({
      title: `Archive "${a.name}"?`,
      message: 'Existing transactions keep their reference. You can restore it later from the same list.',
      confirmText: 'Archive',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => archiveAccount(a.id),
        { success: { title: 'Account archived' }, error: { title: 'Could not archive account' } },
      );
    } catch { /* toast fired */ }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
            <Icon name="wallet" size={16} />
          </div>
          Accounts
        </div>
      </div>
      <form onSubmit={add} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <input
          className="input"
          style={{ flex: '1 1 180px' }}
          placeholder="Account name (e.g. HDFC Savings)"
          value={newName}
          maxLength={40}
          onChange={(e) => setNewName(e.target.value)}
        />
        <select className="input" style={{ width: 150 }} value={newKind} onChange={(e) => setNewKind(e.target.value)}>
          {ACCOUNT_KINDS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
        </select>
        <input
          className="input"
          style={{ width: 140 }}
          type="number"
          step="0.01"
          placeholder="Opening ₹"
          value={newOpening}
          onChange={(e) => setNewOpening(e.target.value)}
        />
        <button className="btn btn-primary" type="submit"><Icon name="plus" size={14} strokeWidth={2.4} /> Add</button>
      </form>
      <div style={{ display: 'grid', gap: 8 }}>
        {accounts.length === 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No accounts yet — add one above.</div>
        )}
        {accounts.map((a) => {
          const balance = accountBalance(a, transactions);
          if (editingId === a.id) {
            return (
              <div key={a.id} className="account-row" style={{ flexWrap: 'wrap' }}>
                <input className="input" style={{ flex: '1 1 180px' }} value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                <select className="input" style={{ width: 140 }} value={editForm.kind}
                  onChange={(e) => setEditForm({ ...editForm, kind: e.target.value })}>
                  {ACCOUNT_KINDS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
                </select>
                <input className="input" type="number" step="0.01" style={{ width: 130 }} value={editForm.openingBalance}
                  onChange={(e) => setEditForm({ ...editForm, openingBalance: e.target.value })} />
                <button className="btn btn-primary" onClick={() => saveEdit(a.id)}>Save</button>
                <button className="btn btn-ghost" onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            );
          }
          return (
            <div key={a.id} className={`account-row${a.archived ? ' archived' : ''}`}>
              <div className="account-meta">
                <div className="account-name">
                  {a.name}
                  {a.archived && <span className="chip" style={{ marginLeft: 8 }}>Archived</span>}
                </div>
                <div className="account-sub">
                  {ACCOUNT_KINDS.find((k) => k.key === a.kind)?.label || a.kind}
                  {' · Opening '}{fmtINR(a.openingBalance || 0)}
                </div>
              </div>
              <div className="account-balance">
                <div className="account-balance-label">Current</div>
                <div className={balance >= 0 ? 'amount-income' : 'amount-expense'} style={{ fontSize: 15 }}>
                  {balance >= 0 ? '' : '-'}{fmtINR(Math.abs(balance))}
                </div>
              </div>
              <div className="card-actions">
                {!a.archived && (
                  <button className="dot-btn" title="Edit" onClick={() => startEdit(a)}>
                    <Icon name="edit" size={14} />
                  </button>
                )}
                {a.archived ? (
                  <button className="dot-btn" title="Restore" onClick={() => restoreAccount(a.id)}>
                    <Icon name="undo" size={14} />
                  </button>
                ) : (
                  <button className="dot-btn" title="Archive" onClick={() => handleArchive(a)}>
                    <Icon name="trash" size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PartiesCard({ businessId, toast }) {
  const safeWrite = useSafeWrite();
  const confirm = useConfirm();
  const parties = useAllParties(businessId) || [];
  const [showArchived, setShowArchived] = useState(false);
  const [editingId, setEditingId] = useState('new');
  const [form, setForm] = useState(emptyPartyForm());

  function startNew() {
    setForm(emptyPartyForm());
    setEditingId('new');
  }
  function startEdit(p) {
    setForm({
      kind: p.kind,
      name: p.name,
      gstin: p.gstin || '',
      stateCode: p.stateCode || '',
      email: p.email || '',
      phone: p.phone || '',
    });
    setEditingId(p.id);
  }

  async function save(e) {
    e?.preventDefault();
    const name = sanitizeText(form.name);
    if (!name) { toast({ type: 'error', title: 'Name is required' }); return; }
    const gstin = form.gstin.trim().toUpperCase();
    if (gstin && !isLikelyGstin(gstin)) {
      toast({ type: 'error', title: 'GSTIN must be 15 alphanumeric characters' });
      return;
    }
    const patch = {
      kind: form.kind,
      name,
      gstin: gstin || null,
      stateCode: form.stateCode || null,
      email: sanitizeText(form.email) || null,
      phone: sanitizeText(form.phone) || null,
    };
    try {
      if (editingId === 'new') {
        await safeWrite(
          () => createParty(businessId, patch),
          { success: { title: `Added ${name}` }, error: { title: 'Could not add party' } },
        );
      } else {
        await safeWrite(
          () => updateParty(editingId, patch),
          { success: { title: `Updated ${name}` }, error: { title: 'Could not update party' } },
        );
      }
      startNew();
    } catch { /* toast fired */ }
  }

  async function handleArchive(p) {
    const ok = await confirm({
      title: `Archive "${p.name}"?`,
      message: 'Existing transactions keep their reference. Restore anytime from the "Show archived" toggle.',
      confirmText: 'Archive',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => archiveParty(p.id),
        { success: { title: 'Archived' }, error: { title: 'Could not archive party' } },
      );
    } catch { /* toast fired */ }
  }

  const visible = showArchived ? parties : parties.filter((p) => !p.archived);
  const clients = visible.filter((p) => p.kind === 'client');
  const vendors = visible.filter((p) => p.kind === 'vendor');

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Icon name="list" size={16} />
          </div>
          Clients & Vendors
        </div>
        <div className="card-actions">
          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
            Show archived
          </label>
        </div>
      </div>

      <form onSubmit={save} style={{ display: 'grid', gap: 10, marginBottom: 16, padding: 14, borderRadius: 12, background: 'var(--hover-bg)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          {editingId === 'new' ? 'Add new' : 'Edit'}
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Kind</label>
            <div className="type-toggle">
              <button type="button" data-tone="client" className={form.kind === 'client' ? 'active' : ''} onClick={() => setForm({ ...form, kind: 'client' })}>Client</button>
              <button type="button" data-tone="vendor" className={form.kind === 'vendor' ? 'active' : ''} onClick={() => setForm({ ...form, kind: 'vendor' })}>Vendor</button>
            </div>
          </div>
          <div>
            <label className="field-label">Name</label>
            <input className="input" value={form.name} maxLength={80}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">GSTIN <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(optional)</span></label>
            <input
              className="input"
              value={form.gstin}
              maxLength={15}
              style={{ letterSpacing: '0.04em', textTransform: 'uppercase' }}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              placeholder="15-character identifier"
            />
          </div>
          <div>
            <label className="field-label">State</label>
            <select className="input" value={form.stateCode} onChange={(e) => setForm({ ...form, stateCode: e.target.value })}>
              <option value="">—</option>
              {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Email</label>
            <input className="input" type="email" value={form.email} maxLength={120}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Phone</label>
            <input className="input" value={form.phone} maxLength={20}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          {editingId !== 'new' && (
            <button type="button" className="btn btn-ghost" onClick={startNew}>Cancel</button>
          )}
          <button type="submit" className="btn btn-primary">
            <Icon name={editingId === 'new' ? 'plus' : 'check'} size={14} strokeWidth={2.4} />
            {editingId === 'new' ? 'Add' : 'Save'}
          </button>
        </div>
      </form>

      <div className="row-2" style={{ gap: 14 }}>
        <PartyList title="Clients" rows={clients} onEdit={startEdit} onArchive={handleArchive} onRestore={restoreParty} />
        <PartyList title="Vendors" rows={vendors} onEdit={startEdit} onArchive={handleArchive} onRestore={restoreParty} />
      </div>
    </div>
  );
}

function PartyList({ title, rows, onEdit, onArchive, onRestore }) {
  return (
    <div>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--text-muted)', fontWeight: 600, margin: '0 0 8px' }}>
        {title} · {rows.length}
      </div>
      {rows.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>None yet.</div>
      ) : (
        <div style={{ display: 'grid', gap: 6 }}>
          {rows.map((p) => (
            <div key={p.id} className={`party-row${p.archived ? ' archived' : ''}`}>
              <div className="party-meta">
                <div className="party-name">{p.name}</div>
                <div className="party-sub">
                  {p.gstin || 'No GSTIN'}
                  {p.stateCode && (() => {
                    const st = INDIAN_STATES.find((s) => s.code === p.stateCode);
                    return st ? ` · ${st.short}` : '';
                  })()}
                  {p.archived && ' · Archived'}
                </div>
              </div>
              <div className="card-actions" style={{ marginLeft: 'auto' }}>
                {!p.archived && (
                  <button className="dot-btn" title="Edit" onClick={() => onEdit(p)}>
                    <Icon name="edit" size={14} />
                  </button>
                )}
                {p.archived ? (
                  <button className="dot-btn" title="Restore" onClick={() => onRestore(p.id)}>
                    <Icon name="undo" size={14} />
                  </button>
                ) : (
                  <button className="dot-btn" title="Archive" onClick={() => onArchive(p)}>
                    <Icon name="trash" size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function emptyPartyForm() {
  return { kind: 'client', name: '', gstin: '', stateCode: '', email: '', phone: '' };
}

/* ---------------- Recurring rules card ---------------- */

function RecurringCard({ businessId, toast }) {
  const safeWrite = useSafeWrite();
  const confirm = useConfirm();
  const categories = useCategories(); // { expense: [{name,color}], income: [...] }
  const rules = useRecurringRules(businessId) || [];
  const [editingId, setEditingId] = useState('new');
  const [form, setForm] = useState(emptyRecurringForm(categories));

  function startNew() {
    setForm(emptyRecurringForm(categories));
    setEditingId('new');
  }

  function startEdit(r) {
    setForm({
      name: r.name,
      type: r.template?.type || 'expense',
      amount: r.template?.amount ?? '',
      category: r.template?.category || '',
      note: r.template?.note || '',
      mode: r.template?.mode || 'UPI',
      cadenceKind: r.cadence?.kind || 'monthly',
      dayOfMonth: r.cadence?.dayOfMonth ?? 1,
      dayOfWeek: r.cadence?.dayOfWeek ?? 1,
      interval: r.cadence?.interval ?? 1,
      monthOfYear: r.cadence?.monthOfYear ?? 0,
      intervalDays: r.cadence?.intervalDays ?? 30,
      nextRunAt: r.nextRunAt || todayIso(),
    });
    setEditingId(r.id);
  }

  async function save(e) {
    e?.preventDefault();
    const name = sanitizeText(form.name);
    if (!name) { toast({ type: 'error', title: 'Name is required' }); return; }
    const amt = parseFloat(form.amount);
    if (!amt || amt <= 0) { toast({ type: 'error', title: 'Amount must be > 0' }); return; }
    if (!form.category) { toast({ type: 'error', title: 'Pick a category' }); return; }

    const cadence = buildCadence(form);
    const template = {
      type: form.type,
      amount: amt,
      category: form.category,
      note: sanitizeText(form.note),
      mode: form.mode,
    };

    try {
      if (editingId === 'new') {
        await safeWrite(
          () => createRecurringRule(businessId, { name, template, cadence }),
          { success: { title: `Added ${name}` }, error: { title: 'Could not add recurring rule' } },
        );
      } else {
        await safeWrite(
          () => updateRecurringRule(editingId, { name, template, cadence, nextRunAt: form.nextRunAt }),
          { success: { title: `Updated ${name}` }, error: { title: 'Could not update rule' } },
        );
      }
      startNew();
    } catch { /* toast fired */ }
  }

  async function handleDelete(r) {
    const ok = await confirm({
      title: `Delete recurring "${r.name}"?`,
      message: 'Past transactions this rule created stay in your ledger. Only the future schedule is removed.',
      confirmText: 'Delete rule',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => deleteRecurringRule(r.id),
        { success: { title: 'Deleted' }, error: { title: 'Could not delete rule' } },
      );
    } catch { /* toast fired */ }
  }

  const cats = (form.type === 'income' ? categories.income : categories.expense) || [];

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Icon name="clock" size={16} />
          </div>
          Recurring transactions
        </div>
      </div>

      <form onSubmit={save} style={{ display: 'grid', gap: 10, marginBottom: 16, padding: 14, borderRadius: 12, background: 'var(--hover-bg)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
          {editingId === 'new' ? 'Add new' : 'Edit'}
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Name</label>
            <input className="input" value={form.name} maxLength={60}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Office rent, Notion subscription" />
          </div>
          <div>
            <label className="field-label">Type</label>
            <div className="type-toggle">
              <button type="button" data-tone="expense" className={form.type === 'expense' ? 'active' : ''} onClick={() => setForm({ ...form, type: 'expense', category: (categories.expense?.[0]?.name) || '' })}>Expense</button>
              <button type="button" data-tone="income" className={form.type === 'income' ? 'active' : ''} onClick={() => setForm({ ...form, type: 'income', category: (categories.income?.[0]?.name) || '' })}>Income</button>
            </div>
          </div>
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Amount (INR)</label>
            <input className="input" type="number" inputMode="decimal" value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
          </div>
          <div>
            <label className="field-label">Category</label>
            <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {cats.length === 0 && <option value="">No categories</option>}
              {cats.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="modal-grid-2">
          <div>
            <label className="field-label">Payment mode</label>
            <select className="input" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
              {MODES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Note</label>
            <input className="input" value={form.note} maxLength={120}
              onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Optional" />
          </div>
        </div>
        <div>
          <label className="field-label">Cadence</label>
          <div className="modal-grid-2">
            <select className="input" value={form.cadenceKind}
              onChange={(e) => setForm({ ...form, cadenceKind: e.target.value })}>
              {CADENCE_KINDS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
            <CadenceDetail form={form} setForm={setForm} />
          </div>
          <div className="hint">{describeCadence(buildCadence(form))}</div>
        </div>
        {editingId !== 'new' && (
          <div>
            <label className="field-label">Next run date</label>
            <input className="input" type="date" value={form.nextRunAt || ''}
              onChange={(e) => setForm({ ...form, nextRunAt: e.target.value })} />
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          {editingId !== 'new' && (
            <button type="button" className="btn btn-ghost" onClick={startNew}>Cancel</button>
          )}
          <button type="submit" className="btn btn-primary">
            <Icon name={editingId === 'new' ? 'plus' : 'check'} size={14} strokeWidth={2.4} />
            {editingId === 'new' ? 'Add rule' : 'Save'}
          </button>
        </div>
      </form>

      {rules.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No recurring rules yet.</div>
      ) : (
        <div style={{ display: 'grid', gap: 6 }}>
          {rules.map((r) => (
            <div key={r.id} className={`party-row${r.active ? '' : ' archived'}`}>
              <div className="party-meta">
                <div className="party-name">
                  {r.name}
                  <span className={`chip ${r.template?.type === 'income' ? 'success' : ''}`} style={{ marginLeft: 8 }}>
                    {r.template?.type === 'income' ? '+ ' : ''}{fmtINR(r.template?.amount || 0)}
                  </span>
                </div>
                <div className="party-sub" style={{ fontFamily: 'inherit' }}>
                  {r.template?.category} · {describeCadence(r.cadence)} · Next {fmtDate(r.nextRunAt)}
                </div>
              </div>
              <div className="card-actions" style={{ marginLeft: 'auto' }}>
                <button className="dot-btn" title={r.active ? 'Pause' : 'Resume'}
                  onClick={() => setRecurringActive(r.id, !r.active)}>
                  <Icon name={r.active ? 'x' : 'check'} size={14} />
                </button>
                <button className="dot-btn" title="Edit" onClick={() => startEdit(r)}>
                  <Icon name="edit" size={14} />
                </button>
                <button className="dot-btn" title="Delete" onClick={() => handleDelete(r)}>
                  <Icon name="trash" size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CadenceDetail({ form, setForm }) {
  if (form.cadenceKind === 'monthly') {
    return (
      <input className="input" type="number" min="1" max="28" value={form.dayOfMonth}
        onChange={(e) => setForm({ ...form, dayOfMonth: parseInt(e.target.value, 10) || 1 })}
        placeholder="Day of month (1–28)" />
    );
  }
  if (form.cadenceKind === 'weekly') {
    return (
      <select className="input" value={form.dayOfWeek}
        onChange={(e) => setForm({ ...form, dayOfWeek: parseInt(e.target.value, 10) })}>
        {WEEKDAYS.map((d) => <option key={d.key} value={d.key}>{d.label}</option>)}
      </select>
    );
  }
  if (form.cadenceKind === 'yearly') {
    return (
      <div style={{ display: 'flex', gap: 6 }}>
        <select className="input" value={form.monthOfYear}
          onChange={(e) => setForm({ ...form, monthOfYear: parseInt(e.target.value, 10) })}>
          {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
        </select>
        <input className="input" type="number" min="1" max="28" value={form.dayOfMonth}
          onChange={(e) => setForm({ ...form, dayOfMonth: parseInt(e.target.value, 10) || 1 })}
          placeholder="Day" style={{ width: 80 }} />
      </div>
    );
  }
  // custom
  return (
    <input className="input" type="number" min="1" value={form.intervalDays}
      onChange={(e) => setForm({ ...form, intervalDays: parseInt(e.target.value, 10) || 30 })}
      placeholder="Every N days" />
  );
}

function buildCadence(form) {
  switch (form.cadenceKind) {
    case 'monthly': return { kind: 'monthly', dayOfMonth: form.dayOfMonth };
    case 'weekly':  return { kind: 'weekly',  dayOfWeek: form.dayOfWeek, interval: form.interval || 1 };
    case 'yearly':  return { kind: 'yearly',  monthOfYear: form.monthOfYear, dayOfMonth: form.dayOfMonth };
    case 'custom':  return { kind: 'custom',  intervalDays: form.intervalDays };
    default: return { kind: 'monthly', dayOfMonth: 1 };
  }
}

function emptyRecurringForm(categories) {
  return {
    name: '',
    type: 'expense',
    amount: '',
    category: categories?.expense?.[0]?.name || '',
    note: '',
    mode: 'UPI',
    cadenceKind: 'monthly',
    dayOfMonth: 1,
    dayOfWeek: 1,
    interval: 1,
    monthOfYear: 0,
    intervalDays: 30,
    nextRunAt: '',
  };
}

/* ---------------- Budgets card ---------------- */

function BudgetsCard({ businessId, toast }) {
  const safeWrite = useSafeWrite();
  const confirm = useConfirm();
  const categories = useCategories(); // { expense: [{name,color}], income: [...] }
  const budgets = useBudgets(businessId) || [];
  const transactions = useLiveQuery(() => activeTxns().toArray(), [], []);
  const [newCategory, setNewCategory] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const expenseCats = (categories.expense || []).map((c) => c.name);
  const budgetedSet = new Set(budgets.map((b) => b.categoryName));
  const availableCats = expenseCats.filter((n) => !budgetedSet.has(n));

  async function add(e) {
    e.preventDefault();
    if (!newCategory) { toast({ type: 'error', title: 'Pick a category' }); return; }
    const amt = parseFloat(newAmount);
    if (!amt || amt <= 0) { toast({ type: 'error', title: 'Amount must be > 0' }); return; }
    try {
      await safeWrite(
        () => setBudget(businessId, newCategory, amt),
        { success: { title: `Budget set for ${newCategory}` }, error: { title: 'Could not set budget' } },
      );
      setNewCategory('');
      setNewAmount('');
    } catch { /* toast fired */ }
  }

  async function updateAmount(b, value) {
    const amt = parseFloat(value);
    if (!amt || amt <= 0) return;
    // Inline blur edit — toast only on failure, silent on success to avoid noise.
    try {
      await safeWrite(
        () => setBudget(businessId, b.categoryName, amt),
        { error: { title: `Could not update ${b.categoryName} budget` } },
      );
    } catch { /* toast fired */ }
  }

  async function remove(b) {
    const ok = await confirm({
      title: `Remove budget for "${b.categoryName}"?`,
      message: 'Your transactions in this category are untouched — only the monthly cap is removed.',
      confirmText: 'Remove',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await safeWrite(
        () => deleteBudget(b.id),
        { success: { title: `Removed ${b.categoryName} budget` }, error: { title: 'Could not remove budget' } },
      );
    } catch { /* toast fired */ }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <Icon name="target" size={16} />
          </div>
          Monthly budgets
        </div>
      </div>

      <form onSubmit={add} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <select
          className="input"
          style={{ flex: '1 1 180px' }}
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
        >
          <option value="">Pick a category…</option>
          {availableCats.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <input
          className="input"
          style={{ width: 160 }}
          type="number"
          step="1"
          placeholder="Monthly cap ₹"
          value={newAmount}
          onChange={(e) => setNewAmount(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={availableCats.length === 0}>
          <Icon name="plus" size={14} strokeWidth={2.4} /> Add budget
        </button>
      </form>

      {budgets.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          No budgets set. Add one above — the dashboard will track this month's spend against it.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {budgets.map((b) => {
            const status = transactions
              ? budgetStatusInline(b, transactions)
              : { spent: 0, pct: 0 };
            const tone = status.pct >= 1 ? 'over' : status.pct >= 0.8 ? 'warn' : 'ok';
            return (
              <div key={b.id} className="party-row">
                <div className="party-meta">
                  <div className="party-name">
                    {b.categoryName}
                    <span className={`chip${tone === 'over' ? ' danger' : tone === 'warn' ? '' : ' success'}`}
                      style={{ marginLeft: 8 }}>
                      {Math.round(status.pct * 100)}%
                    </span>
                  </div>
                  <div className="party-sub" style={{ fontFamily: 'inherit' }}>
                    {fmtINR(status.spent)} spent this month
                  </div>
                </div>
                <input
                  className="input"
                  type="number"
                  defaultValue={b.amount}
                  onBlur={(e) => updateAmount(b, e.target.value)}
                  style={{ width: 130 }}
                />
                <button className="dot-btn" title="Remove" onClick={() => remove(b)}>
                  <Icon name="trash" size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function budgetStatusInline(b, transactions) {
  const monthKey = new Date().toISOString().slice(0, 7);
  const spent = transactions
    .filter((t) => t.type === 'expense' && t.category === b.categoryName && t.date.startsWith(monthKey))
    .reduce((s, t) => s + t.amount, 0);
  const amount = Number(b.amount) || 0;
  return { spent, amount, pct: amount > 0 ? spent / amount : 0 };
}

/* ---------------- Cold-load skeleton ---------------- */

function SettingsSkeleton() {
  return (
    <>
      <div className="card">
        <div className="card-header"><Skeleton width={180} height={16} /></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 18 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <Skeleton width={70} height={11} />
              <Skeleton width="80%" height={16} style={{ marginTop: 6 }} />
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div className="card-header"><Skeleton width={160} height={16} /></div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          <Skeleton width={200} height={36} radius={10} />
          <Skeleton width={140} height={36} radius={10} />
          <Skeleton width={100} height={36} radius={10} />
        </div>
        <table className="txn-table"><tbody><SkeletonRows rows={4} cols={5} /></tbody></table>
      </div>
      <div className="card">
        <div className="card-header"><Skeleton width={200} height={16} /></div>
        <table className="txn-table"><tbody><SkeletonRows rows={3} cols={5} /></tbody></table>
      </div>
    </>
  );
}
