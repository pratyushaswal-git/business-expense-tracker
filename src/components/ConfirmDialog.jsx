import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Icon } from '../lib/icons.jsx';

const ConfirmContext = createContext({
  confirm: async () => false,
});

/**
 * Imperative custom confirmation dialog.
 *
 * Replaces window.confirm() — themed, dismissible by Esc / backdrop click,
 * supports a `danger` tone for destructive actions (red confirm button).
 *
 * Usage:
 *   const confirm = useConfirm();
 *   const ok = await confirm({
 *     title: 'Delete this transaction?',
 *     message: 'It will move to Trash and auto-purge after 30 days.',
 *     confirmText: 'Delete',
 *     tone: 'danger',
 *   });
 *   if (!ok) return;
 */
export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolverRef = useRef(null);
  const confirmBtnRef = useRef(null);

  const confirm = useCallback((opts = {}) => {
    return new Promise((resolve) => {
      // If a previous prompt is somehow still open, resolve it as cancelled.
      if (resolverRef.current) {
        resolverRef.current(false);
      }
      resolverRef.current = resolve;
      setState({
        title: opts.title || 'Are you sure?',
        message: opts.message || '',
        confirmText: opts.confirmText || 'Confirm',
        cancelText: opts.cancelText || 'Cancel',
        tone: opts.tone || 'default', // 'default' | 'danger'
      });
    });
  }, []);

  const close = useCallback((result) => {
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
    setState(null);
  }, []);

  // Keyboard: Esc cancels, Enter confirms.
  useEffect(() => {
    if (!state) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(false); }
      else if (e.key === 'Enter') { e.preventDefault(); close(true); }
    }
    window.addEventListener('keydown', onKey);
    // Focus the confirm button on open so Enter just works.
    setTimeout(() => confirmBtnRef.current?.focus(), 0);
    return () => window.removeEventListener('keydown', onKey);
  }, [state, close]);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {state && (
        <div className="modal-backdrop" onClick={() => close(false)} role="dialog" aria-modal="true">
          <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
            <div className={`confirm-head confirm-head--${state.tone}`}>
              <span className="confirm-ico">
                <Icon name={state.tone === 'danger' ? 'alert' : 'info'} size={18} strokeWidth={2.2} />
              </span>
              <h2 className="confirm-title">{state.title}</h2>
            </div>
            {state.message && <div className="confirm-message">{state.message}</div>}
            <div className="confirm-actions">
              <button type="button" className="btn btn-ghost" onClick={() => close(false)}>
                {state.cancelText}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                className={`btn ${state.tone === 'danger' ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => close(true)}
              >
                {state.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext).confirm;
}
