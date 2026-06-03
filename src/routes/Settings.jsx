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
import { useToast } from '../components/Toast.jsx';

export default function Settings() {
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const trash = useLiveQuery(
    () => deletedTransactions().toArray().then((rows) =>
      rows.sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0)),
    ),
    [], [],
  );
  const { theme, setTheme } = useTheme();
  const { density, setDensity } = useDensity();
  const { palette, setPalette } = usePalette();
  const { toast } = useToast();
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('expense');
  const [catError, setCatError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearInput, setClearInput] = useState('');
  const [demoStatus, setDemoStatus] = useState('');

  async function handleRestore(t) {
    await restoreTransaction(t.id);
    toast({ type: 'success', title: 'Transaction restored', description: `${t.category} · ${fmtINR(t.amount)}` });
  }

  async function handlePurgeOne(t) {
    if (!window.confirm(`Permanently delete this ${t.category} transaction? This cannot be undone.`)) return;
    await permanentlyDeleteTransaction(t.id);
    toast({ type: 'info', title: 'Permanently deleted' });
  }

  async function handleEmptyTrash() {
    if (trash.length === 0) return;
    if (!window.confirm(`Permanently delete all ${trash.length} item${trash.length === 1 ? '' : 's'} in Trash? This cannot be undone.`)) return;
    await db.transactions.bulkDelete(trash.map((t) => t.id));
    toast({ type: 'info', title: 'Trash emptied' });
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
    <div className="page">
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
    </div>
  );
}
