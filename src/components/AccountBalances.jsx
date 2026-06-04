import { Icon } from '../lib/icons.jsx';
import { fmtINR } from '../lib/format.js';
import { ACCOUNT_KINDS } from '../db/db.js';
import { accountBalance } from '../hooks/useAccounts.js';
import EmptyHint from './EmptyHint.jsx';

/**
 * Compact per-account balance grid for the Dashboard.
 *
 * Parent decides whether to mount us (gated on multiAccountEnabled). When
 * mounted with fewer than 2 active accounts, we surface a small CTA so
 * first-run users know how to add more.
 */
export default function AccountBalances({ accounts, transactions }) {
  const live = (accounts || []).filter((a) => !a.archived);
  if (live.length < 2) {
    return (
      <EmptyHint
        id="account-balances"
        icon="wallet"
        title="Track multiple accounts"
        message="Add a second bank or cash account in Settings to see live balances here."
        to="/settings"
        action="Add an account"
      />
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
            <Icon name="wallet" size={16} />
          </div>
          Account balances
        </div>
      </div>
      <div className="acct-balance-grid">
        {live.map((a) => {
          const bal = accountBalance(a, transactions);
          const kindLabel = ACCOUNT_KINDS.find((k) => k.key === a.kind)?.label || a.kind;
          return (
            <div key={a.id} className="acct-tile">
              <div className="acct-tile-head">
                <span className="acct-tile-ico"><Icon name="wallet" size={14} /></span>
                <div style={{ minWidth: 0 }}>
                  <div className="acct-tile-name">{a.name}</div>
                  <div className="acct-tile-kind">{kindLabel}</div>
                </div>
              </div>
              <div className={`acct-tile-bal ${bal >= 0 ? 'pos' : 'neg'}`}>
                {bal >= 0 ? '' : '-'}{fmtINR(Math.abs(bal))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
