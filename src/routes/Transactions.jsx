import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { activeTransactions } from '../db/db.js';
import { useCategories } from '../hooks/useCategories.js';
import { Icon } from '../lib/icons.jsx';
import TransactionsTable from '../components/TransactionsTable.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { Skeleton, SkeletonRows } from '../components/Skeleton.jsx';

export default function Transactions({ search = '', onAddExpense }) {
  const transactions = useLiveQuery(
    () => activeTransactions().toArray(),
    [],
  );
  const categories = useCategories();
  const [filters, setFilters] = useState({ type: 'all', category: 'all', month: 'all', mode: 'all' });
  const [pageSize, setPageSize] = useState(10);

  if (transactions === undefined) {
    return (
      <div className="page">
        <div className="card">
          <div className="card-header">
            <Skeleton width={180} height={16} />
            <div className="card-actions" style={{ marginLeft: 'auto' }}>
              <Skeleton width={80} height={28} radius={10} />
              <Skeleton width={70} height={32} radius={10} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            <Skeleton width={220} height={36} radius={10} />
            <Skeleton width={160} height={36} radius={10} />
            <Skeleton width={160} height={36} radius={10} />
            <Skeleton width={140} height={36} radius={10} />
          </div>
          <table className="txn-table"><tbody><SkeletonRows rows={pageSize} cols={7} /></tbody></table>
        </div>
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="page">
        <div className="card" style={{ minHeight: 480, display: 'grid', placeItems: 'center' }}>
          <EmptyState
            icon="list"
            title="No transactions yet"
            sub="Add your first transaction to get started."
            action={<button className="btn btn-primary" onClick={onAddExpense}><Icon name="plus" size={14} strokeWidth={2.4} /> Add transaction</button>}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon"><Icon name="list" size={16} /></div>
            All Transactions
          </div>
          <div className="card-actions">
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              Rows
              <select className="input" style={{ width: 70, padding: '6px 8px' }} value={pageSize}
                onChange={(e) => setPageSize(parseInt(e.target.value, 10))}>
                {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button className="btn btn-primary" onClick={onAddExpense}>
              <Icon name="plus" size={14} strokeWidth={2.4} /> Add
            </button>
          </div>
        </div>
        <TransactionsTable
          transactions={transactions}
          categories={categories}
          search={search}
          filters={filters}
          setFilters={setFilters}
          pageSize={pageSize}
        />
      </div>
    </div>
  );
}
