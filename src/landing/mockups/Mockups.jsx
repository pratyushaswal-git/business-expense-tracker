/**
 * Live React/CSS mockups for the landing page.
 *
 * These aren't screenshots — they're stripped-down replicas built with the
 * same design tokens (--brand, --success, --danger, etc.) as the real app.
 * Advantages over PNGs: always in sync with the app's visual identity, no
 * asset pipeline, scale crisply at any viewport, dark-mode aware for free.
 *
 * Each mockup is sized to fit its slot:
 *   - DashboardMockup → Hero + Feature: Recurring (full mini-dashboard)
 *   - QuickAddMockup  → Feature: Quick capture (focused on the parser bar)
 *   - GstMockup       → Feature: GST + Clients/Vendors (modal + preview panel)
 *   - AccountsMockup  → Feature: Multi-account + Reports (balance tiles)
 */
import { Icon } from '../../lib/icons.jsx';

const fmt = (n) => '₹' + n.toLocaleString('en-IN');

/* ---------- Dashboard mockup ---------- */

export function DashboardMockup() {
  const months = [38, 56, 42, 71, 58, 84, 62];
  const recent = [
    { cat: 'Software',    note: 'Figma',         mode: 'Card', amount: 1499,  type: 'expense' },
    { cat: 'Consulting',  note: 'Acme retainer', mode: 'Bank', amount: 50000, type: 'income'  },
    { cat: 'Travel',      note: 'Uber',          mode: 'UPI',  amount: 320,   type: 'expense' },
    { cat: 'Meals',       note: 'Team lunch',    mode: 'UPI',  amount: 1240,  type: 'expense' },
  ];
  const max = Math.max(...months);

  return (
    <div className="mock mock-dashboard">
      <div className="mock-topbar">
        <div className="mock-tb-title">Dashboard</div>
        <div className="mock-tb-actions">
          <span className="mock-pill mock-pill--ghost">Mon · 3:20 PM</span>
          <span className="mock-pill mock-pill--brand">+ Add</span>
        </div>
      </div>

      <div className="mock-body">
        <div className="mock-quickadd">
          <span className="mock-quickadd-ico">+</span>
          <span className="mock-quickadd-text">1.2k swiggy food upi</span>
          <span className="mock-pill mock-pill--ok">Expense</span>
          <span className="mock-pill mock-pill--cool">Food · UPI</span>
        </div>

        <div className="mock-metrics">
          <div className="mock-metric mock-metric--income">
            <div className="mock-metric-label">Income</div>
            <div className="mock-metric-value">{fmt(72000)}</div>
            <div className="mock-metric-delta mock-positive">+8% MoM</div>
          </div>
          <div className="mock-metric mock-metric--expense">
            <div className="mock-metric-label">Expense</div>
            <div className="mock-metric-value">{fmt(48320)}</div>
            <div className="mock-metric-delta mock-negative">−3% MoM</div>
          </div>
          <div className="mock-metric mock-metric--net">
            <div className="mock-metric-label">Net</div>
            <div className="mock-metric-value">{fmt(23680)}</div>
            <div className="mock-metric-delta mock-positive">Healthy</div>
          </div>
          <div className="mock-metric mock-metric--balance">
            <div className="mock-metric-label">Balance</div>
            <div className="mock-metric-value">{fmt(142580)}</div>
            <div className="mock-metric-delta mock-positive">+12%</div>
          </div>
        </div>

        <div className="mock-chart-card">
          <div className="mock-chart-head">
            <span className="mock-chart-title">Monthly expenses</span>
            <span className="mock-pill mock-pill--ok">−3% vs last</span>
          </div>
          <div className="mock-chart">
            {months.map((h, i) => (
              <div key={i} className="mock-bar-wrap">
                <div className="mock-bar" style={{ height: `${(h / max) * 100}%` }} />
                <span className="mock-bar-label">{['Dec','Jan','Feb','Mar','Apr','May','Jun'][i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mock-recent">
          {recent.map((r, i) => (
            <div key={i} className="mock-row">
              <span className={`mock-swatch mock-swatch--${r.type === 'income' ? 'inc' : 'exp'}`}>
                {r.cat[0]}
              </span>
              <div className="mock-row-meta">
                <div className="mock-row-cat">{r.cat}</div>
                <div className="mock-row-note">{r.note}</div>
              </div>
              <span className="mock-pill mock-pill--ghost">{r.mode}</span>
              <span className={`mock-amount mock-amount--${r.type}`}>
                {r.type === 'income' ? '+ ' : ''}{fmt(r.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Quick-add mockup ---------- */

export function QuickAddMockup() {
  return (
    <div className="mock mock-pad">
      <div className="mock-quickadd mock-quickadd--lg">
        <span className="mock-quickadd-ico">+</span>
        <span className="mock-quickadd-text">+50000 invoice consulting bank</span>
        <span className="mock-quickadd-kbd">↵</span>
      </div>
      <div className="mock-preview-chips">
        <span className="mock-pill mock-pill--ok">Income</span>
        <span className="mock-pill mock-pill--ghost">{fmt(50000)}</span>
        <span className="mock-pill mock-pill--brand">Consulting</span>
        <span className="mock-pill mock-pill--ghost">Bank</span>
        <span className="mock-pill mock-pill--ghost">"invoice"</span>
      </div>

      <div className="mock-divider"><span>or press</span></div>

      <div className="mock-cmdk">
        <div className="mock-cmdk-input">
          <Icon name="search" size={14} strokeWidth={2.2} />
          <span>Add transaction</span>
          <span className="mock-kbd">⌘K</span>
        </div>
        <div className="mock-cmdk-item mock-cmdk-item--active">
          <span className="mock-cmdk-ico mock-cmdk-ico--brand">+</span>
          <span>Add transaction</span>
          <span className="mock-kbd mock-kbd--mini">N</span>
        </div>
        <div className="mock-cmdk-item">
          <span className="mock-cmdk-ico">⊞</span>
          <span>Go to Dashboard</span>
        </div>
        <div className="mock-cmdk-item">
          <span className="mock-cmdk-ico">≡</span>
          <span>Go to Transactions</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- GST mockup ---------- */

export function GstMockup() {
  return (
    <div className="mock mock-pad">
      <div className="mock-modal">
        <div className="mock-modal-head">
          <span className="mock-cmdk-ico mock-cmdk-ico--brand">+</span>
          <span className="mock-modal-title">Add transaction</span>
        </div>
        <div className="mock-toggle">
          <span className="mock-toggle-btn mock-toggle-btn--exp-active">Expense</span>
          <span className="mock-toggle-btn">Income</span>
        </div>
        <div className="mock-field">
          <div className="mock-field-label">Amount (INR)</div>
          <div className="mock-field-input mock-field-input--big">1180</div>
        </div>
        <div className="mock-field-row">
          <div className="mock-field">
            <div className="mock-field-label">Category</div>
            <div className="mock-field-input">Software</div>
          </div>
          <div className="mock-field">
            <div className="mock-field-label">Vendor</div>
            <div className="mock-field-input">Figma Inc · KA</div>
          </div>
        </div>
        <div className="mock-gst">
          <div className="mock-gst-head">
            <Icon name="info" size={12} strokeWidth={2.4} />
            <span>GST details</span>
            <span className="mock-pill mock-pill--brand mock-pill--mini">18%</span>
          </div>
          <div className="mock-gst-preview">
            <div className="mock-gst-row"><span>Base value</span><strong>{fmt(1000)}</strong></div>
            <div className="mock-gst-row"><span>CGST (9%)</span><strong>{fmt(90)}</strong></div>
            <div className="mock-gst-row"><span>SGST (9%)</span><strong>{fmt(90)}</strong></div>
            <div className="mock-gst-row mock-gst-row--total"><span>Total (you pay)</span><strong>{fmt(1180)}</strong></div>
            <div className="mock-gst-hint">Intra-state · split equally between CGST and SGST.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Recurring + budgets mockup ---------- */

export function RecurringMockup() {
  return (
    <div className="mock mock-pad">
      <div className="mock-due">
        <div className="mock-due-head">
          <span className="mock-due-ico"><Icon name="clock" size={14} strokeWidth={2.4} /></span>
          <div className="mock-due-text">
            <strong>3 recurring entries due</strong>
            <span>Approve or skip each one below</span>
          </div>
          <span className="mock-pill mock-pill--brand">Approve all</span>
        </div>
        <div className="mock-due-body">
          <div className="mock-due-row">
            <div className="mock-due-meta">
              <div className="mock-due-name">Office rent</div>
              <div className="mock-due-sub">Rent · {fmt(15000)} · Due 01 Jul</div>
            </div>
            <span className="mock-pill mock-pill--ghost">Skip</span>
            <span className="mock-pill mock-pill--brand">Add</span>
          </div>
          <div className="mock-due-row">
            <div className="mock-due-meta">
              <div className="mock-due-name">Notion subscription</div>
              <div className="mock-due-sub">Software · {fmt(800)} · Due 03 Jul</div>
            </div>
            <span className="mock-pill mock-pill--ghost">Skip</span>
            <span className="mock-pill mock-pill--brand">Add</span>
          </div>
        </div>
      </div>

      <div className="mock-budgets">
        <div className="mock-budgets-title">Monthly budgets</div>
        {[
          { name: 'Software',  pct: 0.62, spent: 3100, cap: 5000, tone: 'ok' },
          { name: 'Travel',    pct: 0.84, spent: 8400, cap: 10000, tone: 'warn' },
          { name: 'Marketing', pct: 1.10, spent: 11000, cap: 10000, tone: 'over' },
        ].map((b) => (
          <div key={b.name} className="mock-budget">
            <div className="mock-budget-head">
              <span>{b.name}</span>
              <span className={`mock-budget-pct mock-budget-pct--${b.tone}`}>{Math.round(b.pct * 100)}%</span>
            </div>
            <div className="mock-budget-bar">
              <div className={`mock-budget-fill mock-budget-fill--${b.tone}`}
                   style={{ width: `${Math.min(100, b.pct * 100)}%` }} />
            </div>
            <div className="mock-budget-foot">
              <span>{fmt(b.spent)} spent</span>
              <span>of {fmt(b.cap)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Multi-account + reports mockup ---------- */

export function AccountsMockup() {
  const accounts = [
    { name: 'HDFC Savings', kind: 'Bank account', bal: 142580 },
    { name: 'ICICI Current', kind: 'Bank account', bal: 87340 },
    { name: 'Cash drawer',  kind: 'Cash',         bal: 4200 },
  ];
  const series = [40, 55, 38, 62, 50, 72, 60, 78, 64, 82, 70, 88];

  return (
    <div className="mock mock-pad">
      <div className="mock-accounts">
        {accounts.map((a) => (
          <div key={a.name} className="mock-acct">
            <div className="mock-acct-head">
              <span className="mock-acct-ico">₹</span>
              <div>
                <div className="mock-acct-name">{a.name}</div>
                <div className="mock-acct-kind">{a.kind}</div>
              </div>
            </div>
            <div className="mock-acct-bal">{fmt(a.bal)}</div>
          </div>
        ))}
      </div>

      <div className="mock-chart-card">
        <div className="mock-chart-head">
          <span className="mock-chart-title">Income vs Expense · monthly</span>
          <span className="mock-pill mock-pill--ghost">Last 12 months</span>
        </div>
        <div className="mock-line">
          <svg viewBox="0 0 360 120" preserveAspectRatio="none" className="mock-line-svg">
            <defs>
              <linearGradient id="mock-line-fill-a" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--success)" stopOpacity="0.32" />
                <stop offset="100%" stopColor="var(--success)" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="mock-line-fill-b" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--danger)" stopOpacity="0.32" />
                <stop offset="100%" stopColor="var(--danger)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* income line */}
            {(() => {
              const pts = series.map((v, i) => [i * (360 / 11), 110 - (v / 100) * 90]);
              const path = pts.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ');
              const area = `${path} L 360 110 L 0 110 Z`;
              return (
                <>
                  <path d={area} fill="url(#mock-line-fill-a)" />
                  <path d={path} stroke="var(--success)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                </>
              );
            })()}
            {/* expense line */}
            {(() => {
              const exp = series.map((v) => Math.max(20, v * 0.55 + 10));
              const pts = exp.map((v, i) => [i * (360 / 11), 110 - (v / 100) * 90]);
              const path = pts.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ');
              const area = `${path} L 360 110 L 0 110 Z`;
              return (
                <>
                  <path d={area} fill="url(#mock-line-fill-b)" />
                  <path d={path} stroke="var(--danger)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                </>
              );
            })()}
          </svg>
          <div className="mock-line-legend">
            <span><i style={{ background: 'var(--success)' }} /> Income</span>
            <span><i style={{ background: 'var(--danger)' }} /> Expense</span>
          </div>
        </div>
      </div>
    </div>
  );
}
