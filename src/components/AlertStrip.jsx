import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../lib/icons.jsx';

const STORAGE_KEY = 'ledgerly-dismissed-alerts';
const DISMISS_DAYS = 7;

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

export default function AlertStrip({ alerts }) {
  const [dismissed, setDismissed] = useState(() => loadDismissed());

  // Re-load dismissed set whenever the alerts prop instance changes,
  // so a freshly-mounted dashboard reflects newly-expired dismissals.
  useEffect(() => { setDismissed(loadDismissed()); }, []);

  const visible = useMemo(
    () => alerts.filter((a) => !dismissed.has(a.id)),
    [alerts, dismissed],
  );

  if (visible.length === 0) return null;

  function dismiss(id) {
    persistDismissed(id);
    setDismissed((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }

  return (
    <div className="alert-strip" role="region" aria-label="Insights">
      {visible.map((a) => (
        <div className={`alert alert-${a.tone}`} key={a.id} role="status">
          <span className="alert-ico"><Icon name={a.icon} size={14} strokeWidth={2.4} /></span>
          <div className="alert-body">
            <div className="alert-title">{a.title}</div>
            <div className="alert-msg">{a.message}</div>
          </div>
          <button className="alert-close" onClick={() => dismiss(a.id)} aria-label="Dismiss">
            <Icon name="x" size={12} strokeWidth={2.4} />
          </button>
        </div>
      ))}
    </div>
  );
}
