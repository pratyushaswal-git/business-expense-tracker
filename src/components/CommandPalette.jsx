import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Icon } from '../lib/icons.jsx';
import { activeTransactions } from '../db/db.js';
import { fmtINR, fmtDate } from '../lib/format.js';
import { useTheme } from '../hooks/useTheme.jsx';
import { loadDemoData } from '../db/demo.js';
import { useToast } from './Toast.jsx';
import { useConfirm } from './ConfirmDialog.jsx';

export default function CommandPalette({ open, onClose, onAddExpense }) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const confirm = useConfirm();
  const [q, setQ] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const recent = useLiveQuery(
    () => activeTransactions().limit(20).toArray(),
    [], [],
  );

  // Reset state when re-opened
  useEffect(() => {
    if (open) {
      setQ('');
      setCursor(0);
      // focus on next tick so animation doesn't steal it
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const items = useMemo(() => {
    const close = () => onClose();
    const nav = (path) => { navigate(path); close(); };
    const fixed = [
      { id: 'add', label: 'Add transaction', hint: 'New entry', icon: 'plus', kbd: 'N',
        onSelect: () => { close(); onAddExpense?.(); }, kw: 'add new transaction expense income' },
      { id: 'nav-dash', label: 'Go to Dashboard', icon: 'dashboard', onSelect: () => nav('/app'), kw: 'home overview' },
      { id: 'nav-tx', label: 'Go to Transactions', icon: 'list', onSelect: () => nav('/app/transactions'), kw: 'list table' },
      { id: 'nav-rep', label: 'Go to Reports', icon: 'chart', onSelect: () => nav('/app/reports'), kw: 'charts analytics' },
      { id: 'nav-set', label: 'Go to Settings', icon: 'settings', onSelect: () => nav('/app/settings'), kw: 'preferences categories trash' },
      { id: 'theme', label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
        icon: theme === 'dark' ? 'sun' : 'moon', onSelect: () => { setTheme(theme === 'dark' ? 'light' : 'dark'); close(); }, kw: 'theme dark light mode' },
      { id: 'trash', label: 'Open Trash', icon: 'trash', onSelect: () => nav('/app/settings'), kw: 'deleted restore' },
      { id: 'demo', label: 'Load demo data', icon: 'upload',
        onSelect: async () => {
          close();
          const ok = await confirm({
            title: 'Load demo dataset?',
            message: 'Replaces your transactions with ~6 months of sample data. Your categories are kept.',
            confirmText: 'Load demo data',
          });
          if (!ok) return;
          const n = await loadDemoData();
          toast({ type: 'success', title: `Loaded ${n} demo transactions` });
        },
        kw: 'sample seed example' },
    ];

    const txItems = (recent || []).map((t) => ({
      id: `tx-${t.id}`,
      label: `${t.category} · ${fmtINR(t.amount)}`,
      hint: `${fmtDate(t.date)}${t.note ? ' · ' + t.note : ''}`,
      icon: t.type === 'income' ? 'trendUp' : 'trendDown',
      onSelect: () => nav('/app/transactions'),
      kw: `${t.category} ${t.note || ''} ${t.mode || ''} ${t.amount}`,
    }));

    const all = [...fixed, ...txItems];
    if (!q.trim()) return fixed; // keep palette short when empty
    const needle = q.trim().toLowerCase();
    return all.filter((it) =>
      it.label.toLowerCase().includes(needle) ||
      (it.hint || '').toLowerCase().includes(needle) ||
      (it.kw || '').toLowerCase().includes(needle),
    );
  }, [q, recent, theme, navigate, onClose, onAddExpense, setTheme, toast]);

  // Clamp cursor when the filtered list changes
  useEffect(() => { setCursor((c) => Math.min(c, Math.max(0, items.length - 1))); }, [items.length]);

  function onKey(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(items.length - 1, c + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(0, c - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); items[cursor]?.onSelect(); }
    else if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  }

  // Scroll active item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${cursor}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [cursor]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="cmdk" onClick={(e) => e.stopPropagation()}>
        <div className="cmdk-input">
          <Icon name="search" size={16} stroke="var(--text-muted)" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command, page, or transaction…"
            value={q}
            onChange={(e) => { setQ(e.target.value); setCursor(0); }}
            onKeyDown={onKey}
            aria-label="Command palette"
          />
          <kbd className="kbd">esc</kbd>
        </div>
        <div className="cmdk-list" ref={listRef}>
          {items.length === 0 && (
            <div className="cmdk-empty">No matches</div>
          )}
          {items.map((it, i) => (
            <button
              key={it.id}
              data-idx={i}
              className={`cmdk-item${i === cursor ? ' active' : ''}`}
              onMouseEnter={() => setCursor(i)}
              onClick={() => it.onSelect()}
              type="button"
            >
              <span className="cmdk-ico"><Icon name={it.icon || 'arrow'} size={14} /></span>
              <span className="cmdk-label">{it.label}</span>
              {it.hint && <span className="cmdk-hint">{it.hint}</span>}
              {it.kbd && <kbd className="kbd">{it.kbd}</kbd>}
            </button>
          ))}
        </div>
        <div className="cmdk-footer">
          <span><kbd className="kbd">↑↓</kbd> navigate</span>
          <span><kbd className="kbd">↵</kbd> select</span>
          <span><kbd className="kbd">esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
