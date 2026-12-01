import { matchRoutes } from "react-router-dom";
import cx from "@/lib/cx";
import ErrorBoundary from "@/components/ErrorBoundary";
import DesktopWindow from "./DesktopWindow";

/** The page element for a menu link, matched against the shell route table. */
const findPageElement = (pageRoutes, link) => {
  const path = String(link || "").split("#")[0].split("?")[0] || "/";

  // The home route is an index route, which a root-level match would not find.
  if (path === "/") {
    return pageRoutes.find((route) => route.index)?.element || null;
  }

  const matches = matchRoutes(pageRoutes, path);
  const route = matches?.[matches.length - 1]?.route;

  // `*` is the 404 catch-all — there is no page to put inside a window.
  if (!route || route.path === "*") return null;
  return route.element || null;
};

/**
 * DesktopWindows — the Desktop UI mode layer.
 *
 * Sits over the page area only (between the sidebar and the right edge, under
 * the topbar), so the sidebar stays clickable and can open more menus. Each
 * window has its own title bar controls; minimized windows are listed in the
 * topbar, which is also where they are brought back from.
 *
 * While every window is minimized the backdrop is removed, so the page behind
 * is usable again — the topbar list stays as the way back into the windows.
 */
const DesktopWindows = ({
  windows = [],
  activeId = null,
  sidebarCollapsed = false,
  pageRoutes = [],
  onFocus = null,
  onMinimize = null,
  onToggleMaximize = null,
  onClose = null,
}) => {
  if (windows.length === 0) return null;

  const hasVisibleWindow = windows.some((win) => !win.minimized);

  return (
    <div
      className={cx(
        "desktop-layer",
        sidebarCollapsed && "is-sidebar-collapsed",
        !hasVisibleWindow && "is-empty",
      )}
    >
      {hasVisibleWindow && <div className="desktop-backdrop" aria-hidden="true" />}

      {/* Minimized windows stay mounted (hidden), so their page state and the
          position/size the user dragged them to are still there on restore. */}
      <div className="desktop-stage">
        {windows.map((win) => (
          <DesktopWindow
            key={win.id}
            win={win}
            active={win.id === activeId}
            onFocus={onFocus}
            onMinimize={onMinimize}
            onMaximize={onToggleMaximize}
            onClose={onClose}
          >
            <ErrorBoundary resetKey={win.path}>
              {findPageElement(pageRoutes, win.path) || (
                <div className="desktop-window-missing">
                  <strong>Page not available</strong>
                  <p>
                    There is no local page for <code>{win.path}</code>.
                  </p>
                </div>
              )}
            </ErrorBoundary>
          </DesktopWindow>
        ))}
      </div>
    </div>
  );
};

export default DesktopWindows;
