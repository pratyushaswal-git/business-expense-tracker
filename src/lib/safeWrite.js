import { useCallback } from 'react';
import { useToast } from '../components/Toast.jsx';

/**
 * Wrap an async write (Dexie or otherwise) with success + error toasts.
 *
 * Re-throws on error so the caller can branch (e.g. don't close the modal
 * if the write failed). When called from non-React contexts pass `toast`
 * explicitly; from components prefer the `useSafeWrite()` hook below.
 *
 * Usage:
 *   const safeWrite = useSafeWrite();
 *   try {
 *     await safeWrite(
 *       () => db.transactions.add(row),
 *       { success: { title: 'Saved', description: 'Software · ₹1,200' },
 *         error: { title: 'Could not save transaction' } },
 *     );
 *     onClose();
 *   } catch {
 *     // toast already fired — leave modal open so user can retry
 *   }
 */
export async function safeWrite(fn, { toast, success, error, silent = false } = {}) {
  try {
    const result = await fn();
    if (success && !silent && toast) {
      toast({ type: 'success', ...success });
    }
    return result;
  } catch (err) {
    if (!silent && toast) {
      toast({
        type: 'error',
        title: (error && error.title) || 'Save failed',
        description: (error && error.description) || friendly(err),
      });
    }
    console.error('safeWrite failed:', err);
    throw err;
  }
}

export function useSafeWrite() {
  const { toast } = useToast();
  return useCallback(
    (fn, opts = {}) => safeWrite(fn, { toast, ...opts }),
    [toast],
  );
}

function friendly(err) {
  const msg = err?.message || String(err);
  // Strip generic Dexie boilerplate to keep toasts terse
  return msg.replace(/^DexieError:\s*/i, '').slice(0, 140);
}
