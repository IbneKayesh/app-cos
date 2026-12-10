import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/members', label: 'Members' },
  { to: '/savings', label: 'Savings' },
  { to: '/dps', label: 'DPS' },
  { to: '/schedules', label: 'DPS Schedule' },
  { to: '/journals', label: 'Journals' },
  { to: '/chart-of-accounts', label: 'Chart of Accounts' },
  { to: '/branches', label: 'Branches' },
  { to: '/products', label: 'Products' },
];

export default function Layout({ children }) {
  const { member, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const current =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    )?.label || 'Society';

  const initials = (member?.name_en || '?')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">S</span>
          <span className="brand-text">
            <strong>Samriddhi</strong>
            <small>Co-operative Society</small>
          </span>
        </div>

        <nav className="nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-dot" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span className="avatar">{initials}</span>
            <span className="user-meta">
              <strong>{member?.name_en}</strong>
              <small>{member?.member_role} · {member?.branch_name}</small>
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="scrim"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            aria-label="Open menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="topbar-title">
            <h1>{current}</h1>
            <p>{member?.society_name}</p>
          </div>
          <span className="topbar-badge">{member?.member_role}</span>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}
