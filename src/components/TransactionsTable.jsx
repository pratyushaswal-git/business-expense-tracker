import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../lib/icons.jsx';
import { fmtINR, fmtDate } from '../lib/format.js';
import { MODES, softDeleteTransaction, restoreTransaction } from '../db/db.js';
import { useBusiness } from '../hooks/useBusiness.js';
import { useAllParties } from '../hooks/useParties.js';
import EmptyState from './EmptyState.jsx';
import { useToast } from './Toast.jsx';

export function CategorySwatch({ category, categories }) {
  const all = [...categories.expense, ...categories.income];
  const cat = all.find((c) => c.name === category) || { color: '#94a3b8', name: category };
  const initial = (cat.name || '?')[0].toUpperCase();
  return <span className="swatch" style={{ background: cat.color }}>{initial}</span>;
}

function SortHeader({ label, field, sort, setSort, align = 'left' }) {
  const active = sort.field === field;
  const onClick = () => {
    if (active) setSort({ field, dir: sort.dir === 'asc' ? 'desc' : 'asc' });
    else setSort({ field, dir: field === 'date' || field === 'amount' ? 'desc' : 'asc' });
  };
  return (
    <th className={`sortable ${active ? 'sort-active' : ''}`} style={{ textAlign: align }} onClick={onClick}>
      {label}
      <span className="sort-ico">
        {active && sort.dir === 'asc'
          ? <Icon name="chevronDown" size={12} strokeWidth={2.4} />
          : <Icon name="sort" size={12} strokeWidth={2.4} />}
      </span>
    </th>
  );
}

export function Pagination({ page, setPage, totalPages, total }) {
  if (totalPages <= 1) {
    return (
      <div className="pagination">
        <span className="page-info">{total} {total === 1 ? 'row' : 'rows'}</span>
      </div>
    );
  }
  const windowSize = 5;
  const start = Math.max(1, Math.min(page - 2, totalPages - windowSize + 1));
  const end = Math.min(totalPages, start + windowSize - 1);
  const pages = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return (
    <div className="pagination">
      <span className="page-info">Page {page} of {totalPages} · {total} {total === 1 ? 'row' : 'rows'}</span>
      <button className="page-btn" disabled={page === 1} onClick={() => setPage(1)}>
        <Icon name="chevronLeft" size={14} /><Icon name="chevronLeft" size={14} />
      </button>
      <button className="page-btn" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
        <Icon name="chevronLeft" size={14} />
      </button>
      {start > 1 && <span className="page-btn" style={{ cursor: 'default' }}>…</span>}
      {pages.map((p) => (
        <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
      ))}
      {end < totalPages && <span className="page-btn" style={{ cursor: 'default' }}>…</span>}
      <button className="page-btn" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
        <Icon name="chevronRight" size={14} />
      </button>
      <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(totalPages)}>
        <Icon name="chevronRight" size={14} /><Icon name="chevronRight" size={14} />
      </button>
    </div>
  );
}

export default function TransactionsTable({
  transactions,
  categories,
  search = '',
  filters = {},
  setFilters,
  pageSize = 10,
  showControls = true,
  defaultSort = { field: 'date', dir: 'desc' },
}) {
  const [sort, setSort] = useState(defaultSort);
  const [page, setPage] = useState(1);
  const { toast } = useToast();
  const business = useBusiness();
  const partiesList = useAllParties(business?.id) || [];
  const partyById = useMemo(() => {
    const map = new Map();
    for (const p of partiesList) map.set(p.id, p);
    return map;
  }, [partiesList]);

  // Collect unique tags across the input rows for the filter dropdown.
  const tagOptions = useMemo(() => {
    const set = new Set();
    for (const t of transactions) for (const tag of (t.tags || [])) set.add(tag);
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [transactions]);

  async function handleDelete(t) {
    const row = await softDeleteTransaction(t.id);
    if (!row) return;
    toast({
      type: 'success',
      title: 'Transaction moved to Trash',
      description: `${t.category} · ₹${t.amount}`,
      action: {
        label: 'Undo',
        onClick: () => restoreTransaction(t.id),
      },
    });
  }

  const monthsAvailable = useMemo(() => {
    const set = new Set(transactions.map((t) => t.date.slice(0, 7)));
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    let rows = transactions;
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter((t) =>
        t.category.toLowerCase().includes(q) ||
        (t.note || '').toLowerCase().includes(q) ||
        String(t.amount).includes(q) ||
        (t.mode || '').toLowerCase().includes(q));
    }
    if (filters.type && filters.type !== 'all') rows = rows.filter((t) => t.type === filters.type);
    if (filters.category && filters.category !== 'all') rows = rows.filter((t) => t.category === filters.category);
    if (filters.month && filters.month !== 'all') rows = rows.filter((t) => t.date.startsWith(filters.month));
    if (filters.mode && filters.mode !== 'all') rows = rows.filter((t) => (t.mode || 'Cash') === filters.mode);
    if (filters.tag && filters.tag !== 'all') {
      rows = rows.filter((t) => (t.tags || []).includes(filters.tag));
    }
    return rows;
  }, [transactions, search, filters]);

  const sorted = useMemo(() => {
    const rows = [...filtered];
    rows.sort((a, b) => {
      const dir = sort.dir === 'asc' ? 1 : -1;
      const va = a[sort.field];
      const vb = b[sort.field];
      if (typeof va === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });
    return rows;
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => { setPage(1); }, [search, filters.type, filters.category, filters.month, filters.mode, filters.tag, pageSize]);

  const allCats = [...categories.expense, ...categories.income].map((c) => c.name);

  return (
    <div>
      {showControls && (
        <div className="txn-filters">
          <div className="type-toggle" style={{ maxWidth: 280 }}>
            <button className={!filters.type || filters.type === 'all' ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, type: 'all' }))}>All</button>
            <button className={filters.type === 'income' ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, type: 'income' }))}>Income</button>
            <button className={filters.type === 'expense' ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, type: 'expense' }))}>Expense</button>
          </div>
          <select className="input" value={filters.month || 'all'} onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value }))}>
            <option value="all">All months</option>
            {monthsAvailable.map((m) => <option key={m} value={m}>{fmtDate(`${m}-01`, 'month')}</option>)}
          </select>
          <select className="input" value={filters.category || 'all'} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
            <option value="all">All categories</option>
            {allCats.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input" value={filters.mode || 'all'} onChange={(e) => setFilters((f) => ({ ...f, mode: e.target.value }))}>
            <option value="all">All modes</option>
            {MODES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          {tagOptions.length > 0 && (
            <select className="input" value={filters.tag || 'all'} onChange={(e) => setFilters((f) => ({ ...f, tag: e.target.value }))}>
              <option value="all">All tags</option>
              {tagOptions.map((t) => <option key={t} value={t}>#{t}</option>)}
            </select>
          )}
        </div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table className="txn-table">
          <thead>
            <tr>
              <th>S.N</th>
              <SortHeader label="Date" field="date" sort={sort} setSort={setSort} />
              <SortHeader label="Category" field="category" sort={sort} setSort={setSort} />
              <th>Sub-category</th>
              <SortHeader label="Mode" field="mode" sort={sort} setSort={setSort} />
              <SortHeader label="Amount" field="amount" sort={sort} setSort={setSort} align="right" />
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan="7">
                <EmptyState icon="list" title="No transactions match" sub="Try clearing your filters or adjusting the date range." />
              </td></tr>
            ) : rows.map((t, i) => (
              <tr key={t.id}>
                <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{(safePage - 1) * pageSize + i + 1}.</td>
                <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{fmtDate(t.date)}</td>
                <td>
                  <span className="txn-cat">
                    <CategorySwatch category={t.category} categories={categories} />
                    <span>{t.category}</span>
                  </span>
                </td>
                <td style={{ color: 'var(--text-secondary)' }}>
                  <div>{t.note || '—'}</div>
                  {t.partyId && partyById.get(t.partyId) && (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {partyById.get(t.partyId).kind === 'client' ? '🧾 ' : '🛒 '}
                      {partyById.get(t.partyId).name}
                    </div>
                  )}
                  {(t.tags || []).length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                      {t.tags.map((tag) => (
                        <span key={tag} className="tag-chip mini">#{tag}</span>
                      ))}
                    </div>
                  )}
                </td>
                <td><span className="mode-pill">{t.mode || 'Cash'}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <span className={t.type === 'income' ? 'amount-income' : 'amount-expense'}>
                    {t.type === 'income' ? '+ ' : ''}{fmtINR(t.amount)}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    className="dot-btn"
                    title="Delete transaction"
                    onClick={() => handleDelete(t)}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={safePage} setPage={setPage} totalPages={totalPages} total={sorted.length} />
    </div>
  );
}
