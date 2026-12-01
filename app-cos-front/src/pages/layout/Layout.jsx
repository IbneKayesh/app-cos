import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Topbar from "./Topbar";
import Sidebar from "./Sidebar";
import DesktopWindows from "./DesktopWindows";
import useDesktopWindows from "./useDesktopWindows";
import ErrorBoundary from "@/components/ErrorBoundary";
import AppNoticeHost from "@/components/AppNoticeHost";
import IdleWarning from "@/components/IdleWarning";
import IdleGlass from "@/components/IdleGlass";
import cx from "@/lib/cx";
import { useApp } from "@/context/AppContext";
import useIdleLogout from "@/hooks/auth/useIdleLogout";
import { themeVars } from "@/lib/colors";
import { resolveTheme } from "@/lib/themes";
import {
  getAppSettings,
  getStoredAppSettings,
  subscribeStorage,
} from "@/utils/storage";

/**
 * The width at which the shell swaps columns for a menu that slides over the
 * page — the same breakpoint the stylesheet uses for the small-screen rules
 * (`.sidebar` in App.css, and the modal/grid rules beside it).
 */
const NARROW = "(max-width: 640px)";

const isNarrow = () =>
  typeof window !== "undefined" && window.matchMedia(NARROW).matches;

/**
 * Layout — app shell: topbar + sidebar + content outlet.
 *
 * Pages inside the shell sit behind the menu guard (routes/RequireMenuAccess),
 * so only URLs that came back as menus at login — plus the hand-maintained
 * exceptions in lib/routeAccess.js — can be opened directly.
 *
 * Reads the device-local settings so the shell applies the chosen layout
 * (full width / boxed) and the idle auto sign-out.
 *
 * The sidebar starts closed on a phone: there it is a panel over the page
 * rather than a column beside it (see `.sidebar` in App.css), so the page is
 * what the shell opens on, and the menu is asked for with the topbar button.
 */
const Layout = ({ pageRoutes = [] }) => {
  const { logout, displayName } = useApp();
  const location = useLocation();
  // Narrow screens open with the menu shut; wider ones, as it was last left.
  const [collapsed, setCollapsed] = useState(isNarrow);
  const [settings, setSettings] = useState(getAppSettings);
  // UI mode is structural, not a live preview: it follows the *saved* value so
  // picking Web inside a Settings window cannot close that window before the
  // change has been saved.
  const [storedSettings, setStoredSettings] = useState(getStoredAppSettings);

  // Desktop UI mode (Settings -> Layout -> UI mode): sidebar menus open pages
  // in floating windows hosted by `DesktopWindows`.
  const desktopMode = storedSettings.ui_mode === "desktop";
  const desktopWindows = useDesktopWindows(desktopMode);

  // Turning a phone on its side and back is a return to the narrow shell, so
  // the menu shuts again. Widening never reopens it — that is the user's call.
  useEffect(() => {
    const query = window.matchMedia(NARROW);
    const handleChange = (event) => {
      if (event.matches) setCollapsed(true);
    };

    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  // Follow settings changes made on the Settings page (preview and saved).
  useEffect(
    () =>
      subscribeStorage(() => {
        setSettings(getAppSettings());
        setStoredSettings(getStoredAppSettings());
      }),
    [],
  );

  // Boxed layout paints the page background behind the centred shell, so the
  // gradient has to live on <body> (one source of truth: the layout setting).
  useEffect(() => {
    const boxed = settings.layout === "boxed";
    document.body.classList.toggle("is-boxed-layout", boxed);
    return () => document.body.classList.remove("is-boxed-layout");
  }, [settings.layout]);

  // Theme (light | dark | mono) is a data attribute on <html>; index.css holds
  // a token block per theme, so every component follows without knowing about
  // themes. Anything unknown falls back to light.
  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(settings.theme);
    return () => delete document.documentElement.dataset.theme;
  }, [settings.theme]);

  // User-picked colours (accent, sidebar, boxed backdrop/width) are written as
  // custom properties on <html>; the stylesheet tokens stay the fallback, so
  // clearing them restores the defaults.
  useEffect(() => {
    const root = document.documentElement;
    const vars = themeVars(settings);

    Object.entries(vars).forEach(([name, value]) =>
      root.style.setProperty(name, value),
    );

    return () =>
      Object.keys(vars).forEach((name) => root.style.removeProperty(name));
  }, [settings]);

  const { warningOpen, dimOpen, secondsLeft, staySignedIn, signOutNow, dismissDim } =
    useIdleLogout({
      enabled: settings.idle_enabled,
      minutes: settings.idle_minutes,
      action: settings.idle_action,
    });

  const toggleSidebar = useCallback(() => setCollapsed((value) => !value), []);

  // A menu picked on a phone closes the panel, so the page it opened is not
  // left behind it. On a wide screen the sidebar is a column the user keeps.
  const handleNavigate = useCallback(() => {
    if (isNarrow()) setCollapsed(true);
  }, []);

  // While the glass lock screen is up the shell is inert, so the topbar,
  // sidebar and page leave the tab order and the accessibility tree (the
  // overlay is portalled to <body>, so it is not affected).
  return (
    <div
      className={cx("app-layout", settings.layout === "boxed" && "is-boxed")}
      inert={dimOpen || undefined}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      {/* Full-width app-wide notice bar (offline, unsaved, browser hints). */}
      <AppNoticeHost />

      <Topbar
        onToggleSidebar={toggleSidebar}
        onLogout={logout}
        desktopWindows={desktopWindows.windows}
        activeDesktopWindowId={desktopWindows.activeId}
        onRestoreDesktopWindow={desktopWindows.focusWindow}
        onMinimizeDesktopWindow={desktopWindows.minimizeWindow}
        onCloseDesktopWindow={desktopWindows.closeWindow}
      />

      <div className="app-body">
        {/* Menus are read from localStorage inside the Sidebar. */}
        <Sidebar
          collapsed={collapsed}
          onNavigate={handleNavigate}
          desktopMode={desktopMode}
          onOpenWindow={desktopWindows.openWindow}
          openDesktopPaths={desktopWindows.windows.map((win) => win.path)}
        />

        <main className="app-content" id="main-content" tabIndex={-1}>
          {/* Keyed by pathname so every page swap fades and rises in
              (`.route-transition` in App.css); resetKey clears a caught
              error when the route changes. */}
          <div key={location.pathname} className="route-transition">
            <ErrorBoundary resetKey={location.pathname} onReset>
              <Outlet />
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Desktop UI mode: pages open as floating windows over the content area
          (the sidebar stays reachable, so more menus can be opened). */}
      <DesktopWindows
        windows={desktopWindows.windows}
        activeId={desktopWindows.activeId}
        sidebarCollapsed={collapsed}
        pageRoutes={pageRoutes}
        onFocus={desktopWindows.focusWindow}
        onMinimize={desktopWindows.minimizeWindow}
        onToggleMaximize={desktopWindows.toggleMaximizeWindow}
        onClose={desktopWindows.closeWindow}
      />

      {/* Idle UI follows the "When idle" setting (see useIdleLogout): either the
          countdown popup that precedes a sign-out, or the glass dim overlay. */}
      <IdleWarning
        open={warningOpen}
        secondsLeft={secondsLeft}
        onStay={staySignedIn}
        onSignOut={signOutNow}
      />
      <IdleGlass open={dimOpen} onDismiss={dismissDim} userName={displayName} />
    </div>
  );
};

export default Layout;
