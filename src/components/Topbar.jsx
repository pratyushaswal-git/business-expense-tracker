import { useEffect, useState } from 'react';

export default function Topbar({ onMenu }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const time = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
  const date = now.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="bg-white/70 backdrop-blur border-b border-slate-200 sticky top-0 z-20">
      <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
        <button
          onClick={onMenu}
          className="md:hidden p-2 rounded-md hover:bg-slate-100"
          aria-label="Open menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        </button>

        <div className="min-w-0">
          <div className="font-semibold leading-tight truncate">
            Hi <span aria-hidden>👋</span>
          </div>
          <div className="text-xs text-slate-500 truncate">
            Track all your expenses and transactions
          </div>
        </div>

        <div className="ml-auto hidden sm:flex items-center gap-2 text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-full px-3 py-1.5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" strokeLinecap="round" />
          </svg>
          <span>{time}</span>
          <span className="text-slate-300">·</span>
          <span>{date}</span>
        </div>
      </div>
    </header>
  );
}
