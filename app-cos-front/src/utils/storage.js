// Centralized localStorage utility for managing app data
const STORAGE_KEY = "bs.cos.26";
const STORAGE_KEY_LOGIN = "bs.cos.26.conf";

// Broadcast so components follow storage instead of reading it once on mount
// (e.g. menus that arrive just after login).
export const STORAGE_CHANGED_EVENT = "app:storage-changed";

const notifyStorageChanged = (data) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(STORAGE_CHANGED_EVENT, { detail: { data } }),
  );
};

const defaultData = {
  users: null,
  bsins: null,
  token: null,
  refresh_token: null,
  login_at: null, // ISO stamp written by setLoggedUser ("Login Time" on the home page)
  menus: [],
  menus_loading: false, // true while the Menus API call is in flight
  recent_links: [],
};

const confData = {
  saved_user: null,
  is_saved: false,
  theme: "green",
  sidebar: "visible",
};

const getStorageData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? { ...defaultData, ...JSON.parse(data) } : { ...defaultData };
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return { ...defaultData };
  }
};

const setStorageData = (data) => {
  try {
    const currentData = getStorageData();
    const updatedData = { ...currentData, ...data };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    notifyStorageChanged(updatedData);
  } catch (error) {
    console.error("Error writing to localStorage:", error);
  }
};

const clearStorageData = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing localStorage:", error);
  }
};

const getStorageLoginData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY_LOGIN);
    return data ? { ...confData, ...JSON.parse(data) } : { ...confData };
  } catch (error) {
    console.error("Error reading from localStorage:", error);
    return { ...confData };
  }
};

const setStorageLoginData = (data) => {
  try {
    const currentData = getStorageLoginData();
    const updatedData = { ...currentData, ...data };
    localStorage.setItem(STORAGE_KEY_LOGIN, JSON.stringify(updatedData));
    // Broadcast so the shell reacts to settings changes immediately.
    notifyStorageChanged(getStorageData());
  } catch (error) {
    console.error("Error writing to localStorage:", error);
  }
};

/* ------------------------------------------------------------------
 * App settings — device-local preferences edited on the Settings page.
 * ------------------------------------------------------------------ */

/**
 * Every user-facing setting with its default, so the Settings page can always
 * show a value and offer a per-section "Defaults" reset.
 */
const DEFAULT_SETTINGS = {
  idle_enabled: true,
  idle_minutes: 15,
  // "signout" = auto sign out after the idle warning (default)
  // "dim"     = dim the screen and show a glass clock until activity returns
  idle_action: "dim",
  fullscreen: false, // resume full screen after a reload (topbar button)
  // "web"     = sidebar menus open the page at its own URL (default)
  // "desktop" = sidebar menus open the page in a floating window instead
  ui_mode: "web",
  layout: "full", // "full" | "boxed"
  ui_scale: 100, // 80–100 % size of the whole interface (see lib/uiScale.js)
  theme: "light", // "light" | "dark" | "mono" (see lib/themes.js)
  toast_position: "top-center", // "top-right" | "top-center" | "bottom-right"
  notice_enabled: true, // full-width app notice bar (offline, unsaved, browser)
  notice_message: "", // "" = use the built-in browser notice text
  dashboard_layout: {}, // per-user home page blocks (see getDashboardLayout)
  // Colours (see `lib/colors.js` -> `themeVars`).
  accent_color: "#2563eb",
  sidebar_color: "", // "" = follow the theme (see SIDEBAR_DEFAULTS)
  boxed_from: "#d32f2f",
  boxed_to: "#1976d2",
  boxed_width: 1320,
};

/* ------------------------------------------------------------------
 * Remembered login — device-local, survives logout so a returning user sees
 * their avatar and only has to type a password.
 * ------------------------------------------------------------------ */

/**
 * The remembered login as `{ username, name, image }`, or null.
 * `image` is a ready `<img src>` value (see `lib/avatar.js`).
 */
const getRememberedProfile = () => {
  const conf = getStorageLoginData();
  const username = conf?.is_saved ? String(conf.saved_user || "").trim() : "";
  if (!username) return null;

  return {
    username,
    name: String(conf.saved_name || "").trim() || username,
    image: conf.saved_image || null,
  };
};

/** Convenience: just the remembered username, or "". */
const getRememberedUser = () => getRememberedProfile()?.username || "";

/** Saves `{ username, name, image }`; pass null (or no username) to forget. */
const setRememberedProfile = (profile = null) => {
  const username = String(profile?.username || "").trim();

  if (!username) {
    setStorageLoginData({
      saved_user: null,
      saved_name: null,
      saved_image: null,
      is_saved: false,
    });
    return;
  }

  setStorageLoginData({
    saved_user: username,
    saved_name: String(profile.name || "").trim() || username,
    saved_image: profile.image || null,
    is_saved: true,
  });
};

/* ------------------------------------------------------------------
 * Settings preview — live edits before they are saved.
 *
 * The Settings page keeps a draft and wants the whole shell to follow it at
 * once, without writing to localStorage until Save. The draft is held here in
 * memory and overlaid on the stored settings, so every `getAppSettings()`
 * reader (Layout, UIProvider, useFullscreen...) picks it up immediately. It is
 * never persisted: `setAppSettings` still writes only what is stored.
 * ------------------------------------------------------------------ */

/** Un-saved settings draft, or null when nothing is being previewed. */
let settingsPreview = null;

/** Stored settings merged over the defaults (ignores any preview). */
const getStoredSettings = () => ({
  ...DEFAULT_SETTINGS,
  ...(getStorageLoginData()?.settings || {}),
});

/** Current settings, including any un-saved preview from the Settings page. */
const getAppSettings = () => ({ ...getStoredSettings(), ...(settingsPreview || {}) });

/** Overlays a settings draft on the stored values and broadcasts the change. */
const setSettingsPreview = (patch = {}) => {
  settingsPreview = { ...settingsPreview, ...patch };
  notifyStorageChanged(getStorageData());
};

/** Drops the draft so the shell falls back to the stored settings. */
const clearSettingsPreview = () => {
  if (!settingsPreview) return;
  settingsPreview = null;
  notifyStorageChanged(getStorageData());
};

/** Persists a settings patch (ignoring any preview) and returns the result. */
const setAppSettings = (patch = {}) => {
  const next = { ...getStoredSettings(), ...patch };
  setStorageLoginData({ settings: next });
  return next;
};

/* ------------------------------------------------------------------
 * Dashboard layout — which home page blocks are shown, in which order,
 * remembered per user on this device:
 *   { [userId]: { order: ["approvals", "stock"], hidden: ["stock"] } }
 * An empty `order` means "default order"; unknown block ids are ignored by the
 * consumer, so removing or adding a block never breaks a stored layout.
 * ------------------------------------------------------------------ */

/** One user's dashboard layout as `{ order, hidden }` (never null). */
const getDashboardLayout = (userId = null) => {
  const key = String(userId || "guest");
  const entry = getAppSettings().dashboard_layout?.[key];

  return {
    order: Array.isArray(entry?.order) ? entry.order : [],
    hidden: Array.isArray(entry?.hidden) ? entry.hidden : [],
  };
};

/** Stores one user's dashboard layout and returns the stored entry. */
const setDashboardLayout = (userId = null, layout = {}) => {
  const key = String(userId || "guest");
  const layouts = getAppSettings().dashboard_layout || {};

  const next = {
    ...layouts,
    [key]: {
      order: Array.isArray(layout.order) ? layout.order : [],
      hidden: Array.isArray(layout.hidden) ? layout.hidden : [],
    },
  };

  setAppSettings({ dashboard_layout: next });
  return next[key];
};

/* ------------------------------------------------------------------
 * Session helpers — every read/write of the session goes through here so
 * no component touches localStorage directly (see todo item 5).
 * ------------------------------------------------------------------ */

/** The signed-in user profile stored under `users`, or null. */
const getLoggedUser = () => getStorageData()?.users || null;

/** True when a user profile is present in storage. */
const isLoggedIn = () => Boolean(getLoggedUser());

/** When the current session started (ISO string), or null. */
const getLoginAt = () => getStorageData()?.login_at || null;

/**
 * Stores the login response profile (and optional token) and stamps the login
 * time. Returns the stamp so callers can keep it in memory too.
 */
const setLoggedUser = (user, token = null) => {
  if (!user) return null;
  const loginAt = new Date().toISOString();
  setStorageData({
    users: user,
    token: token || user.token || "session",
    login_at: loginAt,
  });
  return loginAt;
};

/** Wipes the session but keeps the remembered-login preferences. */
const clearLoggedUser = () => {
  clearStorageData();
};

/* ------------------------------------------------------------------
 * Menus — persisted by `useLogin.getLoggedUserMenus` and rendered by the
 * Sidebar. Each row keeps the raw API shape (see todo item 8):
 *   MENUS_ID -> id, MENUS_LINKS -> link, MENUS_MNAME -> label,
 *   MENUS_PARNT -> parent, MENUS_ORDER -> order, MENUS_ICONS -> icon name.
 * ------------------------------------------------------------------ */

const getMenus = () => getStorageData()?.menus || [];

const setMenus = (menus) => setStorageData({ menus: Array.isArray(menus) ? menus : [] });

/** True while the menu tree is being fetched (drives the sidebar loading state). */
const getMenusLoading = () => Boolean(getStorageData()?.menus_loading);

const setMenusLoading = (loading) =>
  setStorageData({ menus_loading: Boolean(loading) });

/** Top-ten most-opened menus, most used first (`recent_links` in storage). */
const getRecentMenus = () => getStorageData()?.recent_links || [];

/** Records one open/click of a menu and keeps only the ten most-used. */
const pushRecentMenu = (menu) => {
  if (!menu?.id) return;
  const current = getRecentMenus();
  const key = String(menu.id);
  const existing = current.find((entry) => String(entry.id) === key);

  const next = existing
    ? current.map((entry) =>
        String(entry.id) === key ? { ...entry, count: (entry.count || 1) + 1 } : entry,
      )
    : [
        ...current,
        {
          id: menu.id,
          label: menu.label ?? "",
          link: menu.link ?? "",
          icon: menu.iconName ?? null,
          count: 1,
        },
      ];

  next.sort((a, b) => (b.count || 0) - (a.count || 0));
  setStorageData({ recent_links: next.slice(0, 15) });
};

/** Follows storage changes so components stay in sync with any writer. */
const subscribeStorage = (listener) => {
  if (typeof window === "undefined" || typeof listener !== "function") return () => {};
  const handler = (event) => listener(event?.detail?.data ?? getStorageData());
  window.addEventListener(STORAGE_CHANGED_EVENT, handler);
  return () => window.removeEventListener(STORAGE_CHANGED_EVENT, handler);
};

export {
  DEFAULT_SETTINGS,
  getStorageData,
  setStorageData,
  clearStorageData,
  getStorageLoginData,
  setStorageLoginData,
  getRememberedProfile,
  setRememberedProfile,
  getRememberedUser,
  getAppSettings,
  getStoredSettings as getStoredAppSettings,
  setAppSettings,
  setSettingsPreview,
  clearSettingsPreview,
  getDashboardLayout,
  setDashboardLayout,
  getLoggedUser,
  getLoginAt,
  isLoggedIn,
  setLoggedUser,
  clearLoggedUser,
  getMenus,
  setMenus,
  getMenusLoading,
  setMenusLoading,
  getRecentMenus,
  pushRecentMenu,
  subscribeStorage,
};
