import { Icon } from '../lib/icons.jsx';

export default function EmptyState({ icon = 'list', title, sub, action }) {
  return (
    <div className="empty">
      <div className="empty-art"><Icon name={icon} size={42} strokeWidth={1.6} /></div>
      <div className="empty-title">{title}</div>
      <div className="empty-sub">{sub}</div>
      {action}
    </div>
  );
}
