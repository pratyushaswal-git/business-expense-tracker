import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';

const STORAGE_KEY = 'ledgerly-dismissed-hints';
const DISMISS_DAYS = 30;

function loadDismissed() {
  try {
    const obj = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    const cutoff = Date.now() - DISMISS_DAYS * 86_400_000;
    const cleaned = Object.fromEntries(
      Object.entries(obj).filter(([, ts]) => typeof ts === 'number' && ts > cutoff),
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    return new Set(Object.keys(cleaned));
  } catch {
    return new Set();
  }
}

function persistDismissed(id) {
  try {
    const obj = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    obj[id] = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch { /* ignore */ }
}

/**
 * Small dashed CTA card for empty/first-run widgets. Dismissible — sticks
 * for 30 days. Use a stable `id` per hint so dismissals persist.
 *
 * Props:
 *   id       — unique key for the dismissal record (required)
 *   icon     — Icon name (default 'plus')
 *   title    — primary line (bold)
 *   message  — secondary line (optional)
 *   to       — react-router path; renders a "Set up →" link
 *   action   — button text (default 'Set up')
 */
export default function EmptyHint({ id, icon = 'plus', title, message, to, action = 'Set up' }) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (loadDismissed().has(id)) setDismissed(true);
  }, [id]);

  if (dismissed) return null;

  function dismiss() {
    persistDismissed(id);
    setDismissed(true);
  }

  return (
    <div className="empty-hint" role="note">
      <span className="empty-hint-ico"><Icon name={icon} size={16} strokeWidth={2.2} /></span>
      <div className="empty-hint-text">
        <strong>{title}</strong>
        {message && <span>{message}</span>}
      </div>
      {to && (
        <Link to={to} className="empty-hint-action">
          {action} <Icon name="arrow" size={12} strokeWidth={2.4} />
        </Link>
      )}
      <button className="empty-hint-close" onClick={dismiss} aria-label="Dismiss">
        <Icon name="x" size={12} strokeWidth={2.4} />
      </button>
    </div>
  );
}
