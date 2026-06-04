import { useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { fmtINR, fmtDate } from '../lib/format.js';
import { approveRecurring, skipRecurring } from '../hooks/useRecurring.js';
import { useToast } from './Toast.jsx';

/**
 * Compact "N recurring due" pill on Dashboard. Click to expand into an inline
 * panel with Approve / Skip / Approve-all controls. Nothing materialises until
 * the user clicks approve — recurring transactions are *proposed*, never auto-inserted.
 */
export default function RecurringDueWidget({ rules }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  if (!rules || rules.length === 0) return null;

  async function approveOne(rule) {
    await approveRecurring(rule);
    toast({
      type: 'success',
      title: `${rule.name} added`,
      description: `${rule.template?.category} · ${fmtINR(rule.template?.amount)}`,
    });
  }

  async function skipOne(rule) {
    await skipRecurring(rule);
    toast({ type: 'info', title: `Skipped ${rule.name}` });
  }

  async function approveAll() {
    for (const r of rules) await approveRecurring(r);
    toast({ type: 'success', title: `${rules.length} recurring entries added` });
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
          <strong>{rules.length} recurring {rules.length === 1 ? 'entry' : 'entries'} due</strong>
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
              <Icon name="check" size={14} strokeWidth={2.4} /> Approve all ({rules.length})
            </button>
          </div>
          <div style={{ display: 'grid', gap: 6 }}>
            {rules.map((r) => (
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
