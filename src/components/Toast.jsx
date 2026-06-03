import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';

const ToastContext = createContext({
  toast: () => {},
  dismiss: () => {},
});

let _seq = 0;
const nextId = () => `t${++_seq}`;

/**
 * Global toast queue.
 *
 * Usage:
 *   const { toast } = useToast();
 *   toast({ title: 'Saved' });
 *   toast({ title: 'Deleted', type: 'success', action: { label: 'Undo', onClick: () => restore() } });
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    const handle = timers.current.get(id);
    if (handle) {
      clearTimeout(handle);
      timers.current.delete(id);
    }
  }, []);

  const toast = useCallback((opts) => {
    const id = nextId();
    const item = {
      id,
      title: opts.title || '',
      description: opts.description || '',
      type: opts.type || 'info', // 'info' | 'success' | 'error' | 'warning'
      action: opts.action || null, // { label, onClick }
      durationMs: opts.durationMs ?? (opts.action ? 6000 : 3500),
    };
    setToasts((list) => [...list, item]);
    if (item.durationMs > 0) {
      const handle = setTimeout(() => dismiss(id), item.durationMs);
      timers.current.set(id, handle);
    }
    return id;
  }, [dismiss]);

  // Clean up any pending timers on unmount
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div className="toast-stack" role="region" aria-label="Notifications" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }) {
  const icon = toast.type === 'success'
    ? 'check'
    : toast.type === 'error'
    ? 'x'
    : toast.type === 'warning'
    ? 'alert'
    : 'info';
  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <span className="toast-ico"><Icon name={icon} size={14} strokeWidth={2.4} /></span>
      <div className="toast-body">
        {toast.title && <div className="toast-title">{toast.title}</div>}
        {toast.description && <div className="toast-desc">{toast.description}</div>}
      </div>
      {toast.action && (
        <button
          className="toast-action"
          onClick={() => {
            try { toast.action.onClick(); } finally { onDismiss(); }
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button className="toast-close" onClick={onDismiss} aria-label="Dismiss">
        <Icon name="x" size={12} strokeWidth={2.4} />
      </button>
    </div>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
