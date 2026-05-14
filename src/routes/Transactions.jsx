import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db.js';
import { useCategories } from '../hooks/useCategories.js';
import { Icon } from '../lib/icons.jsx';
import TransactionsTable from '../components/TransactionsTable.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Transactions({ search = '', onAddExpense }) {
  const transactions = useLiveQuery(
    () => db.transactions.orderBy('date').reverse().toArray(),
    [], [],
  );
  const categories = useCategories();
  const [filters, setFilters] = useState({ type: 'all', category: 'all', month: 'all', mode: 'all' });
  const [pageSize, setPageSize] = useState(10);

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
