import { Icon } from '../lib/icons.jsx';
import { fmtINR } from '../lib/format.js';
import { categoryHex } from '../lib/categoryColor.js';
import { budgetStatus } from '../hooks/useBudgets.js';
import { currentMonthKey } from '../lib/period.js';
import EmptyHint from './EmptyHint.jsx';

/**
 * Per-category budget progress bars for the current month.
 * When no budgets are configured, falls back to a first-run hint.
 */
export default function BudgetsWidget({ budgets, transactions }) {
  if (!budgets || budgets.length === 0) {
    return (
      <EmptyHint
        id="budgets"
        icon="target"
        title="Set monthly budgets"
        message="Track per-category spending caps. We'll warn you at 80% and again at the limit."
        to="/settings"
        action="Set budgets"
      />
    );
  }
  const monthKey = currentMonthKey();

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--warning-soft)', color: 'var(--warning)' }}>
            <Icon name="target" size={16} />
          </div>
          Monthly budgets
        </div>
        <span className="chip">{budgets.length} {budgets.length === 1 ? 'category' : 'categories'}</span>
      </div>
      <div style={{ display: 'grid', gap: 12 }}>
        {budgets.map((b) => {
          const { spent, amount, pct } = budgetStatus(b, transactions, monthKey);
          const pctClamped = Math.min(1, pct);
          const tone = pct >= 1 ? 'over' : pct >= 0.8 ? 'warn' : 'ok';
          return (
            <div key={b.id} className="budget-row">
              <div className="budget-head">
                <span className="budget-swatch" style={{ background: categoryHex(b.categoryName) }} />
                <span className="budget-name">{b.categoryName}</span>
                <span className={`budget-pct ${tone}`}>{Math.round(pct * 100)}%</span>
              </div>
              <div className="budget-bar">
                <div
                  className={`budget-bar-fill ${tone}`}
                  style={{ width: `${pctClamped * 100}%` }}
                />
              </div>
              <div className="budget-foot">
                <span>{fmtINR(spent)} spent</span>
                <span>of {fmtINR(amount)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
