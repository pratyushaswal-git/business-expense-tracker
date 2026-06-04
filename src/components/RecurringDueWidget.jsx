import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { fmtINR, fmtDate } from '../lib/format.js';
import { approveRecurring, skipRecurring } from '../hooks/useRecurring.js';
import { useToast } from './Toast.jsx';
import { useSafeWrite } from '../lib/safeWrite.js';
import EmptyHint from './EmptyHint.jsx';

/**
 * Three render states:
 *   - `rules` has entries → compact "N due" pill that expands inline
 *   - `rules` empty but `totalCount > 0` → render nothing (user has rules, nothing's due today — no need to clutter Dashboard)
 *   - `rules` empty AND `totalCount === 0` → first-run EmptyHint pointing to Settings
 *
 * Nothing materialises until the user clicks Approve — recurring transactions
 * are always proposed, never auto-inserted.
 */
export default function RecurringDueWidget({ rules, totalCount = 0 }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const safeWrite = useSafeWrite();
  const due = rules || [];

  if (due.length === 0) {
    if (totalCount === 0) {
      return (
        <EmptyHint
          id="recurring-rules"
          icon="clock"
          title="Set up recurring transactions"
          message="Rent, salaries, SaaS — propose them on schedule, approve in one tap."
          to="/settings"
          action="Add a rule"
        />
      );
    }
    return null;
  }

  async function approveOne(rule) {
    try {
      await safeWrite(
        () => approveRecurring(rule),
        {
          success: { title: `${rule.name} added`, description: `${rule.template?.category} · ${fmtINR(rule.template?.amount)}` },
          error: { title: `Couldn't add ${rule.name}` },
        },
      );
    } catch { /* toast already fired */ }
  }

  async function skipOne(rule) {
    try {
      await safeWrite(
        () => skipRecurring(rule),
        {
          success: { title: `Skipped ${rule.name}` },
          error: { title: `Couldn't skip ${rule.name}` },
        },
      );
    } catch { /* toast already fired */ }
  }

  async function approveAll() {
    let failed = 0;
    for (const r of due) {
      try { await approveRecurring(r); }
      catch { failed += 1; }
    }
    if (failed === 0) {
      toast({ type: 'success', title: `${due.length} recurring entries added` });
    } else if (failed === due.length) {
      toast({ type: 'error', title: 'Could not add any entries', description: 'Check your storage and try again.' });
    } else {
      toast({ type: 'warning', title: `${due.length - failed} added, ${failed} failed` });
    }
    setOpen(false);
  }

  return (
    <div className={`card recurring-due${open ? ' expanded' : ''}`}>
      <button
        type="button"
        className="recurring-due-head"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="recurring-due-ico">
          <Icon name="clock" size={14} strokeWidth={2.4} />
        </span>
        <div className="recurring-due-text">
          <strong>{due.length} recurring {due.length === 1 ? 'entry' : 'entries'} due</strong>
          <span>{open ? 'Approve or skip each one below' : 'Click to review and confirm'}</span>
        </div>
        <span className="recurring-due-chev">
          <Icon name="chevronDown" size={14} strokeWidth={2.4} />
        </span>
      </button>

      {open && (
        <div className="recurring-due-body">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
            <button className="btn btn-primary" onClick={approveAll}>
              <Icon name="check" size={14} strokeWidth={2.4} /> Approve all ({due.length})
            </button>
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {due.map((r) => (
              <div key={r.id} className="recurring-row">
                <div className="recurring-meta">
                  <div className="recurring-name">{r.name}</div>
                  <div className="recurring-sub">
                    {r.template?.category}
                    {' · '}
                    {r.template?.type === 'income' ? '+ ' : ''}{fmtINR(r.template?.amount || 0)}
                    {' · '}
                    Due {fmtDate(r.nextRunAt)}
                  </div>
                </div>
                <button className="btn btn-ghost" onClick={() => skipOne(r)}>Skip</button>
                <button className="btn btn-primary" onClick={() => approveOne(r)}>
                  <Icon name="check" size={14} strokeWidth={2.4} /> Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
