import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';

const TITLES = {
  '/app': { h: 'Dashboard', sub: 'Track your business income & expenses.' },
  '/app/transactions': { h: 'Transactions', sub: 'Every entry, filtered and searchable.' },
  '/app/reports': { h: 'Reports', sub: 'Trends, breakdowns & exports.' },
  '/app/settings': { h: 'Settings', sub: 'Categories, currency, data & export.' },
};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function Topbar({ onMenu, onAddExpense, onOpenPalette, search, setSearch }) {
  const now = useClock();
  const { pathname } = useLocation();
  const title = TITLES[pathname] || { h: 'Business Expense Manager', sub: '' };
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  const dateStr = `${now.getDate()} ${MON[now.getMonth()]} ${now.getFullYear()}`;

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Menu"><Icon name="menu" size={18} /></button>
      <div style={{ minWidth: 0 }}>
        <h1 className="greet-h1">{title.h}</h1>
        <div className="greet-sub">{title.sub}</div>
      </div>
      <div className="topbar-right">
        <div className="clock-chip">
          <Icon name="clock" size={14} /> {timeStr} · {dateStr} · IN
        </div>
        <div className="search">
          <Icon name="search" size={14} stroke="var(--text-muted)" />
          <input
            id="topbar-search"
            placeholder="Search transactions, categories…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <kbd className="kbd" title="Press / to focus">/</kbd>
        </div>
        {onOpenPalette && (
          <button className="icon-btn" onClick={onOpenPalette} title="Command palette (Ctrl/⌘K)" aria-label="Open command palette">
            <Icon name="search" size={16} />
          </button>
        )}
        <button className="btn btn-primary" onClick={onAddExpense} title="Add (N)">
          <Icon name="plus" size={14} strokeWidth={2.4} /> Add
        </button>
      </div>
    </header>
  );
}
