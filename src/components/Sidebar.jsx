import { NavLink } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', group: 'General', end: true },
  { to: '/transactions', label: 'Transactions', icon: 'list', group: 'General' },
  { to: '/reports', label: 'Reports', icon: 'chart', group: 'General' },
  { to: '/settings', label: 'Settings', icon: 'settings', group: 'Other' },
];

const GROUPS = ['General', 'Other'];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="mark">₹</div>
          <div className="name">Expense Manager</div>
        </div>
        {GROUPS.map((g) => (
          <div key={g} className="sidebar-section">
            <div className="sidebar-section-label">{g}</div>
            {NAV.filter((n) => n.group === g).map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon name={n.icon} size={18} />
                <span className="nav-label">{n.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </aside>
    </>
  );
}
