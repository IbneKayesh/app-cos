import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  IconMenu,
  IconUser,
  IconLogout,
  IconLock,
  IconSettings,
  IconBell,
  IconClose,
  IconExpand,
  IconCompress,
} from "@/icons";
import cx from "@/lib/cx";
import Avatar from "@/components/Avatar";
import Calculator from "@/components/Calculator";
import { useApp } from "@/context/AppContext";
import { useNotifications } from "@/context/NotificationContext";
import { formatRelativeTime } from "@/utils/datetime";
import useFullscreen from "@/hooks/useFullscreen";

/**
 * Topbar — brand chrome, sidebar toggle, full screen toggle, notification bell
 * and the logged-user overlay card. Without a session it offers a "Sign in"
 * link.
 *
 * In Desktop UI mode it also lists the open windows across the middle, so they
 * can be switched between even when a window is minimized to nothing but this
 * list. Clicking the front-most window minimizes it; any other brings it back
 * to the front.
 */
const Topbar = ({
  onToggleSidebar,
  onLogout = null,
  desktopWindows = [],
  activeDesktopWindowId = null,
  onRestoreDesktopWindow = null,
  onMinimizeDesktopWindow = null,
  onCloseDesktopWindow = null,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const {
    isFullscreen,
    isSupported: fullscreenSupported,
    toggleFullscreen,
  } = useFullscreen();
  const { displayName, user, logout } = useApp();
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications();
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const panelRef = useRef(null);
  const role =
    user?.USERS_MASTR || user?.MASTR_UNAME || user?.USERS_EMAIL || null;

  // Close whichever overlay is open on an outside click.
  useEffect(() => {
    if (!menuOpen && !panelOpen) return undefined;
    const handlePointerDown = (event) => {
      if (menuOpen && !menuRef.current?.contains(event.target))
        setMenuOpen(false);
      if (panelOpen && !panelRef.current?.contains(event.target))
        setPanelOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [menuOpen, panelOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    // Hide the session (AppContext clears storage) and return to the login page.
    (onLogout || logout)?.();
    navigate("/login", { replace: true });
  };

  const handleDesktopWindowClick = (win) => {
    if (!win.minimized && win.id === activeDesktopWindowId)
      onMinimizeDesktopWindow?.(win.id);
    else onRestoreDesktopWindow?.(win.id);
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-icon-btn"
          aria-label="Toggle navigation"
          onClick={onToggleSidebar}
        >
          <IconMenu />
        </button>
        <Link to="/" className="topbar-brand" aria-label="MRP home">
          <span className="topbar-brand-mark">
            {/* Brand mark comes from public/favicon.png (served under the app base) */}
            <img
              src={`${import.meta.env.BASE_URL}favicon.png`}
              alt=""
              width={22}
              height={22}
            />
          </span>
          <span className="topbar-brand-text">
            <span className="topbar-brand-title">MRP</span>
            <span className="topbar-brand-sub">
              Material Requirements Planning
            </span>
          </span>
        </Link>
      </div>

      {/* Desktop UI mode: one numbered entry per open window. */}
      {desktopWindows.length > 0 && (
        <div className="topbar-windows" role="toolbar" aria-label="Open windows">
          {desktopWindows.map((win, index) => (
            <div
              key={win.id}
              className={cx(
                "topbar-window",
                win.id === activeDesktopWindowId && "is-active",
                win.minimized && "is-minimized",
              )}
            >
              <button
                type="button"
                className="topbar-window-main"
                title={win.label}
                aria-label={`${win.label}${win.minimized ? " (minimized)" : ""}`}
                aria-pressed={win.id === activeDesktopWindowId}
                onClick={() => handleDesktopWindowClick(win)}
              >
                {win.icon && (
                  <span className="topbar-window-icon">{win.icon}</span>
                )}
                <span className="topbar-window-index">({index + 1})</span>
                <span className="topbar-window-label">{win.label}</span>
              </button>

              <button
                type="button"
                className="topbar-window-close"
                aria-label={`Close ${win.label}`}
                title={`Close ${win.label}`}
                onClick={() => onCloseDesktopWindow?.(win.id)}
              >
                <IconClose size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="topbar-right">
        {/* Calculator — opens as a modal above the whole app. */}
        <Calculator />

        {/* Full screen — hidden where the browser has no Fullscreen API, and on
            a phone, where the screen is already the whole screen. */}
        {fullscreenSupported && (
          <button
            type="button"
            className="topbar-icon-btn topbar-fullscreen"
            aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
            aria-pressed={isFullscreen}
            title={isFullscreen ? "Exit full screen" : "Full screen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? (
              <IconCompress size={18} />
            ) : (
              <IconExpand size={18} />
            )}
          </button>
        )}

        {/* Notifications */}
        <div className="topbar-notifications" ref={panelRef}>
          <button
            type="button"
            className="topbar-icon-btn topbar-bell"
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            aria-haspopup="menu"
            aria-expanded={panelOpen}
            onClick={() => {
              setPanelOpen((open) => !open);
              setMenuOpen(false);
            }}
          >
            <IconBell size={18} />
            {unreadCount > 0 && (
              <span className="topbar-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {panelOpen && (
            <div className="notification-panel" role="menu">
              <div className="notification-panel-header">
                <span className="notification-panel-title">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="notification-panel-count">
                      {unreadCount} new
                    </span>
                  )}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="notification-panel-action"
                    onClick={markAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <ul className="notification-list">
                {notifications.length === 0 && (
                  <li className="notification-empty">
                    You&apos;re all caught up.
                  </li>
                )}

                {notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={cx(
                        "notification-item",
                        !item.read && "is-unread",
                      )}
                      onClick={() => markRead(item.id)}
                    >
                      <span
                        className={cx(
                          "notification-dot",
                          `notification-dot-${item.variant}`,
                        )}
                        aria-hidden="true"
                      />
                      <span className="notification-body">
                        <span className="notification-title">{item.title}</span>
                        <span className="notification-message">
                          {item.message}
                        </span>
                        <span className="notification-time">
                          {formatRelativeTime(item.time)}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="notification-panel-footer">
                <Link
                  to="/notifications"
                  className="notification-panel-link"
                  onClick={() => setPanelOpen(false)}
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Logged user */}
        <div className="topbar-user" ref={menuRef}>
          <button
            type="button"
            className="topbar-user-trigger"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => {
              setMenuOpen((open) => !open);
              setPanelOpen(false);
            }}
          >
            <Avatar user={user} name={displayName} size="sm" onDark />
            <span className="topbar-user-name">
              {user ? displayName : "Guest"}
            </span>
          </button>

          {menuOpen && (
            <div className="topbar-menu topbar-user-card" role="menu">
              {user ? (
                <>
                  <div className="topbar-menu-header">
                    <Avatar user={user} name={displayName} onDark />
                    <div className="topbar-menu-header-text">
                      <span className="topbar-user-card-name">
                        {displayName}
                      </span>
                      {role && (
                        <span className="topbar-menu-header-sub">{role}</span>
                      )}
                    </div>
                  </div>
                  {/* Every entry below is a menu action (button), not a link. */}
                  <button
                    type="button"
                    role="menuitem"
                    className="topbar-menu-item"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/settings");
                    }}
                  >
                    <IconSettings size={15} />
                    Settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="topbar-menu-item"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/change-password");
                    }}
                  >
                    <IconLock size={15} />
                    Change password
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="topbar-menu-item"
                    onClick={handleLogout}
                  >
                    <IconLogout size={15} />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  role="menuitem"
                  className="topbar-menu-item"
                  onClick={() => setMenuOpen(false)}
                >
                  <IconUser size={15} />
                  Sign in
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
