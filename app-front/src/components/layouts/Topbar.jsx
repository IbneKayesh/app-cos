import { useAuth } from '@/context/AuthContext.jsx';
import { IconArrowLeft } from '@/icons/index.jsx';

/** Sticky top bar: mobile menu, sidebar toggle, page title and role badge. */
export default function Topbar({ title, hidden, onOpenMenu, onToggleSidebar }) {
  const { member } = useAuth();

  return (
    <header className="topbar">
      <button
        type="button"
        className="menu-toggle"
        aria-label="Open menu"
        onClick={onOpenMenu}
      >
        <span />
        <span />
        <span />
      </button>

      <button
        type="button"
        className={`sidebar-collapse ${hidden ? 'is-hidden' : ''}`}
        aria-label={hidden ? 'Show sidebar' : 'Hide sidebar'}
        title={hidden ? 'Show sidebar' : 'Hide sidebar'}
        onClick={onToggleSidebar}
      >
        <IconArrowLeft />
      </button>

      <div className="topbar-title">
        <h1>{title}</h1>
        <p>{member?.society_name}</p>
      </div>

      <span className="topbar-badge">{member?.member_role}</span>
    </header>
  );
}
