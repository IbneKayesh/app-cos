import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext.jsx';
import {
  IconArrowLeft,
  IconChevronDown,
  IconLogout,
  IconUser,
} from '@/icons/index.jsx';

/**
 * Sticky top bar.
 * Left: menu toggle, sidebar toggle, brand logo and name, then the society
 * name with the branch name under it, from the stored session.
 * Right: the logged in user's avatar and name. A click opens the profile
 * card with the user icon, the name and the sign out button.
 */
export default function Topbar({ hidden, onOpenMenu, onToggleSidebar }) {
  const { member, logout } = useAuth();
  const [openProfile, setOpenProfile] = useState(false);
  const profileRef = useRef(null);
  const triggerRef = useRef(null);
  const logoutRef = useRef(null);

  const initials = (member?.name_en || '?')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Close the profile card on an outside click or Escape.
  useEffect(() => {
    if (!openProfile) return undefined;

    const onPointerDown = (event) => {
      if (!profileRef.current?.contains(event.target)) setOpenProfile(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenProfile(false);
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openProfile]);

  // Move focus to the card when it opens, and back to the button on close.
  useEffect(() => {
    if (!openProfile) return undefined;
    logoutRef.current?.focus();
    return () => triggerRef.current?.focus();
  }, [openProfile]);

  const signOut = () => {
    setOpenProfile(false);
    logout();
  };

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

      <div className="brand">
        <span className="brand-mark">
          {(member?.society_name || 'C').charAt(0).toUpperCase()}
        </span>
        <span className="brand-text">
          <strong>{member?.society_name || 'Co-operative Society'}</strong>
          <small>Co-operative Society</small>
        </span>
      </div>

      <span className="topbar-divider" />

      <div className="topbar-title">
        <h1 title={member?.society_name}>{member?.society_name}</h1>
        <p title={member?.branch_name}>{member?.branch_name}</p>
      </div>

      <div className="topbar-user" ref={profileRef}>
        <button
          ref={triggerRef}
          type="button"
          className="topbar-profile-btn"
          aria-haspopup="true"
          aria-expanded={openProfile}
          onClick={() => setOpenProfile((current) => !current)}
        >
          <span className="topbar-avatar">{initials}</span>
          <span className="topbar-user-name">{member?.name_en}</span>
          <IconChevronDown size={13} />
        </button>

        {openProfile && (
          <div className="profile-card">
            <span className="profile-card-icon">
              <IconUser size={22} />
            </span>
            <strong className="profile-card-name">{member?.name_en}</strong>
            <button
              ref={logoutRef}
              type="button"
              className="profile-card-logout"
              onClick={signOut}
            >
              <IconLogout size={15} />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
