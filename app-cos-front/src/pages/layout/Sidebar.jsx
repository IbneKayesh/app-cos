import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import cx from "@/lib/cx";
import {
  IconChevronDown,
  IconClock,
  IconFolder,
  IconHome,
  IconSettings,
} from "@/icons";
import { getMenuIcon } from "@/icons/menuIcons";
import { formatParentChild } from "@/lib/menuTree";
import Clock from "@/components/Clock";
import InputText from "@/components/InputText";
import Skeleton from "@/components/Skeleton";
import {
  getMenus,
  getMenusLoading,
  getRecentMenus,
  pushRecentMenu,
  subscribeStorage,
} from "@/utils/storage";

const hasChildren = (item) => Array.isArray(item.items) && item.items.length > 0;

const firstLink = (item) => {
  if (item.link) return item.link;
  return (item.items || []).map(firstLink).find(Boolean) || null;
};

/** True when the item (or one of its descendants) matches the current route. */
const containsPath = (item, pathname) => {
  if (item.link) {
    const path = item.link.split("#")[0];
    if (pathname === path || (path !== "/" && pathname.startsWith(`${path}/`))) return true;
  }
  return (item.items || []).some((child) => containsPath(child, pathname));
};

const countLeaves = (item) =>
  hasChildren(item)
    ? item.items.reduce((total, child) => total + countLeaves(child), 0)
    : 1;

/* --------------------------------------------------------------- icons -- */

/** `MENUS_ICONS` -> icon element via the mapping in icons/index.jsx. */
const resolveIcon = (name, size = 15) => getMenuIcon(name, size);

/* --------------------------------------------------------- menu tree -- */

/**
 * Attaches the resolved icon elements to the parent/child tree produced by
 * `formatParentChild` (groups fall back to a folder glyph).
 */
const decorateMenuTree_v1 = (list, level = 0) =>
  list.map((node) => ({
    ...node,
    icon: node.iconName
      ? resolveIcon(node.iconName, level === 0 ? 16 : 15)
      : level === 0
        ? <IconFolder size={16} />
        : null,
    items: decorateMenuTree(node.items || [], level + 1),
  }));

const decorateMenuTree = (list, level = 0) =>
  list.map((node) => ({
    ...node,
    icon: node.iconName
      ? resolveIcon(node.iconName, level === 0 ? 16 : 15)
      : hasChildren(node)
        ? <IconFolder size={16} />
        : null,
    items: decorateMenuTree(node.items || [], level + 1),
  }));

/** The "recent" group: top-ten most-opened menus with their open count. */
const buildRecentGroup = (recent = []) => ({
  id: "__recent__",
  label: "Recent",
  icon: <IconClock size={16} />,
  items: recent
    .filter((entry) => entry?.link)
    .map((entry) => ({
      id: `__recent__-${entry.id}`,
      label: entry.label || entry.link,
      link: entry.link,
      icon: entry.icon ? resolveIcon(entry.icon, 15) : <IconHome size={15} />,
      badge: entry.count,
    })),
});

/** Keeps a branch when it, or any descendant, matches the query. */
const filterTree = (list, needle) => {
  const result = [];

  for (const node of list) {
    const children = filterTree(node.items || [], needle);
    const matches = String(node.label || "").toLowerCase().includes(needle);

    if (matches) {
      result.push({ ...node, __open: true });
    } else if (children.length) {
      result.push({ ...node, items: children, __open: true });
    }
  }

  return result;
};

const readSidebarMenus = () => {
  // Flat API rows -> parent/child groups (MENUS_PARNT is the group label).
  const menus = decorateMenuTree(formatParentChild(getMenus()));
  const recent = getRecentMenus();
  return recent.length > 0 ? [buildRecentGroup(recent), ...menus] : menus;
};

/**
 * Sidebar — parent/child navigation tree sourced from localStorage.
 *
 * Collapsing hides it completely (no narrow rail): the box animates its width
 * shut in CSS and the content stays mounted (clipped, `inert`) so it opens
 * again with its scroll position and expanded branches intact.
 *
 * `onNavigate` is called when a menu is picked — `Layout` uses it to shut the
 * sidebar on a phone, where it is a panel over the page rather than a column
 * beside it. A parent that only expands its branch is not a navigation and does
 * not call it.
 *
 * In Desktop UI mode (`desktopMode`) a menu does not navigate at all: the link
 * becomes a button that asks `onOpenWindow` to open the page in a floating
 * window. `openDesktopPaths` holds the links already open, so they can be
 * marked as active in the tree.
 */
const Sidebar = ({
  collapsed = false,
  defaultOpenIds = [],
  openIds = null,
  onToggle = null,
  onNavigate = null,
  desktopMode = false,
  onOpenWindow = null,
  openDesktopPaths = null,
  className = null,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const controlled = Array.isArray(openIds);
  // User toggles are remembered per id; route-derived defaults fill the rest.
  const [toggles, setToggles] = useState({});
  const [menus, setMenus] = useState(readSidebarMenus);
  const [loading, setLoading] = useState(getMenusLoading);
  const [query, setQuery] = useState("");

  // Follow storage so menus appear as soon as login finishes (or logout
  // clears), and so the loading state tracks the Menus API call.
  useEffect(
    () =>
      subscribeStorage(() => {
        setMenus(readSidebarMenus());
        setLoading(getMenusLoading());
      }),
    [],
  );

  const visibleMenus = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return menus;
    return filterTree(menus, needle);
  }, [menus, query]);

  /** Hash-aware active check, so /components and /components#states differ. */
  const isLinkActive = useCallback(
    (item) => {
      if (!item?.link) return false;
      const [path, hash] = item.link.split("#");
      if (location.pathname !== path) return false;
      if (hash) return location.hash === `#${hash}`;
      return !location.hash;
    },
    [location.hash, location.pathname],
  );

  const searchOpen = Boolean(query.trim());

  const isOpen = useCallback(
    (item) => {
      if (searchOpen) return Boolean(item.__open);
      return controlled
        ? openIds.includes(item.id)
        : toggles[item.id] ??
            (defaultOpenIds.includes(item.id) || containsPath(item, location.pathname));
    },
    [controlled, defaultOpenIds, location.pathname, openIds, searchOpen, toggles],
  );

  const toggle = useCallback(
    (item) => {
      const next = !isOpen(item);

      if (controlled) {
        onToggle?.(item.id, next);
        return;
      }
      setToggles((previous) => ({ ...previous, [item.id]: next }));
      onToggle?.(item.id, next);
    },
    [controlled, isOpen, onToggle],
  );

  const handleParentClick = (item) => {
    // Unreachable while collapsed (the box is clipped and `inert`), but keep the
    // guard so a stray programmatic click still goes somewhere useful.
    if (collapsed) {
      const link = firstLink(item);
      if (link) navigate(link);
      return;
    }
    toggle(item);
  };

  /**
   * Records the open so the "recent" group can rank the most-used menus, and
   * tells the shell a menu was picked. The hard-coded Settings link calls this
   * too, with no item of its own.
   */
  const handleLinkClick = (item) => {
    onNavigate?.();
    if (!item?.link || item.id.startsWith("__recent__")) return;
    pushRecentMenu(item);
  };

  /** True while `link` is already open in a desktop window. */
  const isDesktopOpen = (link) =>
    Boolean(link) && (openDesktopPaths || []).includes(link);

  /** Desktop UI mode: open the page in a window instead of changing the URL. */
  const handleDesktopLink = (item) => {
    onNavigate?.();
    if (!item?.link) return;
    if (item.id && !item.id.startsWith("__")) pushRecentMenu(item);
    onOpenWindow?.({
      path: item.link,
      label: item.label,
      icon: item.icon,
    });
  };

  const renderItems = (list, level) => (
    <ul className={cx("sidebar-tree", level > 0 && "sidebar-sub")}>
      {list.map((item) => {
        const children = hasChildren(item);
        const open = children && isOpen(item);
        const active = isLinkActive(item) || containsPath(item, location.pathname);
        const isParent = children || level === 0;

        if (!children) {
          const opened = isDesktopOpen(item.link);
          const linkClass = cx(
            "sidebar-link",
            level > 0 && "is-child",
            level === 0 && "is-parent-link",
            (active || opened) && "is-active",
          );
          const content = (
            <>
              {item.icon && <span className="sidebar-link-icon">{item.icon}</span>}
              <span className="sidebar-link-label">{item.label}</span>
              {item.badge !== undefined && item.badge !== null && (
                <span className="sidebar-count">{item.badge}</span>
              )}
            </>
          );

          return (
            <li key={item.id} className="sidebar-node">
              {desktopMode ? (
                <button
                  type="button"
                  className={linkClass}
                  aria-current={active ? "page" : undefined}
                  aria-pressed={opened || undefined}
                  onClick={() => handleDesktopLink(item)}
                >
                  {content}
                </button>
              ) : (
                <NavLink
                  to={item.link}
                  end={item.link === "/"}
                  className={linkClass}
                  aria-current={active ? "page" : undefined}
                  onClick={() => handleLinkClick(item)}
                >
                  {content}
                </NavLink>
              )}
            </li>
          );
        }

        return (
          <li
            key={item.id}
            className={cx(
              "sidebar-node",
              open && "is-open",
              active && "is-active-branch",
            )}
          >
            <button
              type="button"
              className={cx("sidebar-parent", isParent && level === 0 && "is-group")}
              aria-expanded={open}
              aria-controls={`sidebar-branch-${item.id}`}
              onClick={() => handleParentClick(item)}
            >
              {item.icon && <span className="sidebar-link-icon">{item.icon}</span>}
              <span className="sidebar-link-label">{item.label}</span>
              <span className="sidebar-count">{countLeaves(item)}</span>
              <span className={cx("sidebar-caret", open && "is-open")} aria-hidden="true">
                <IconChevronDown size={13} />
              </span>
            </button>

            {open && (
              <div id={`sidebar-branch-${item.id}`}>{renderItems(item.items, level + 1)}</div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    // While collapsed the box is width 0, so `inert` keeps the clipped content
    // out of the tab order and the accessibility tree.
    <aside
      className={cx("sidebar", collapsed && "is-collapsed", className)}
      inert={collapsed || undefined}
    >
      <nav className="sidebar-nav" aria-label="Main navigation">
        <div className="sidebar-search">
          <InputText
            type="search"
            size="sm"
            fullWidth
            clearable
            label={null}
            placeholder="Search menus..."
            value={query}
            aria-label="Search menus"
            onChange={(value) => setQuery(value)}
          />
        </div>
        {loading ? (
          <div className="sidebar-loading" aria-busy="true" aria-live="polite">
            <span className="sr-only">Loading menus…</span>
            <Skeleton variant="text" count={6} />
          </div>
        ) : visibleMenus.length > 0 ? (
          renderItems(visibleMenus, 0)
        ) : (
          <p className="sidebar-empty">No menus available.</p>
        )}
      </nav>

      {/* Hard-coded footer: live clock + Settings, pinned to the bottom. */}
      <div className="sidebar-footer">
        <Clock />
        {desktopMode ? (
          <button
            type="button"
            className={cx(
              "sidebar-link",
              isDesktopOpen("/settings") && "is-active",
            )}
            onClick={() =>
              handleDesktopLink({
                id: "__settings__",
                label: "Settings",
                link: "/settings",
                icon: <IconSettings size={16} />,
              })
            }
          >
            <span className="sidebar-link-icon">
              <IconSettings size={16} />
            </span>
            <span className="sidebar-link-label">Settings</span>
          </button>
        ) : (
          <NavLink
            to="/settings"
            className={({ isActive }) => cx("sidebar-link", isActive && "is-active")}
            onClick={handleLinkClick}
          >
            <span className="sidebar-link-icon">
              <IconSettings size={16} />
            </span>
            <span className="sidebar-link-label">Settings</span>
          </NavLink>
        )}

        {/* The build this app was published from — `Version: 071026-2`: the day
            the build was cut, and which build of that day it was. It is written
            into the bundle by `buildVersion` in build/version.js. */}
        {__BUILD_VERSION__ && (
          <p className="sidebar-version">Version: {__BUILD_VERSION__}</p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
