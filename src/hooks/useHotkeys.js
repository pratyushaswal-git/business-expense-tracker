import { useEffect, useRef } from 'react';

/**
 * Global keyboard shortcuts.
 *
 * handlers: map of "key" -> fn(event)
 *   - "n", "?", "/" — plain keys
 *   - "mod+k" — Ctrl on Windows/Linux, Cmd on macOS
 *   - "esc" — Escape
 *
 * By default, plain-key shortcuts are ignored while typing in an input,
 * textarea, contenteditable, or select. Modifier shortcuts (mod+...) always fire.
 */
export function useHotkeys(handlers, { enabled = true } = {}) {
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!enabled) return undefined;
    function onKey(e) {
      const map = handlersRef.current || {};
      const key = normalizeEvent(e);
      const fn = map[key];
      if (!fn) return;
      if (isPlainKey(key) && isTypingTarget(e.target)) return;
      e.preventDefault();
      fn(e);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}

function normalizeEvent(e) {
  const mod = e.metaKey || e.ctrlKey;
  const k = e.key.toLowerCase();
  if (k === 'escape') return 'esc';
  if (mod) return `mod+${k}`;
  return k;
}

function isPlainKey(k) {
  return !k.includes('+') && k !== 'esc';
}

function isTypingTarget(el) {
  if (!el) return false;
  const tag = (el.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  return false;
}
