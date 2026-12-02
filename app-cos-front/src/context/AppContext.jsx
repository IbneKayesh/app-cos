import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiLogout, SESSION_EXPIRED_EVENT } from "@/utils/api";
import {
  clearLoggedUser,
  getLoggedUser,
  getLoginAt,
  getStorageData,
  setLoggedUser,
} from "@/utils/storage";

const AppContext = createContext(null);

// Session is stored under the centralized storage helper (see `src/utils/storage.js`).

/** Reads a permission list from the many shapes a login response may use. */
const readPermissions = (profile) => {
  const raw =
    profile?.PERMISSIONS ??
    profile?.permissions ??
    profile?.Permission ??
    profile?.ACCESS ??
    [];

  if (Array.isArray(raw)) {
    return raw
      .map((entry) => (typeof entry === "string" ? entry : entry?.code || entry?.CODE))
      .filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
  }
  return [];
};

const readRoles = (profile) => {
  const raw = profile?.ROLES ?? profile?.roles ?? profile?.ROLE ?? profile?.role ?? [];
  if (Array.isArray(raw)) {
    return raw
      .map((entry) => (typeof entry === "string" ? entry : entry?.name || entry?.NAME))
      .filter(Boolean);
  }
  return raw ? [String(raw)] : [];
};

/**
 * useApp — single source of truth for the signed-in user.
 *
 *   const { user, setSession, logout } = useApp();          // login state
 *   const { hasPermission, displayName } = useApp();        // profile helpers
 *   const { loginAt } = useApp();                           // ISO login timestamp
 *   if (!hasPermission("PR_APPROVE")) return <EmptyState />;
 *
 * `useLogin` performs the API call and hands the response to `setSession`.
 */
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within <AppProvider>");
  }
  return context;
};

/** Reads the stored session synchronously (never throws). */
const readStoredUser = () => {
  try {
    return getLoggedUser();
  } catch {
    return null;
  }
};

/** Reads the stored login time synchronously (never throws). */
const readStoredLoginAt = () => {
  try {
    return getLoginAt();
  } catch {
    return null;
  }
};

/**
 * AppProvider — holds the login state and mirrors it to localStorage through
 * `utils/storage.js`. `App.jsx` validates login/logout once and passes the
 * result in as `initialUser`.
 */
export const AppProvider = ({ children, initialUser = undefined }) => {
  // Restore a stored session during the first render (synchronous, no flicker).
  const [user, setUser] = useState(() =>
    initialUser === undefined ? readStoredUser() : initialUser,
  );
  const [sessionExpired, setSessionExpired] = useState(false);
  // When the current session started (ISO string) — shown as "Login Time".
  const [loginAt, setLoginAt] = useState(readStoredLoginAt);

  const clearSession = useCallback(() => {
    try {
      clearLoggedUser();
    } catch {
      // Storage unavailable — drop the in-memory session anyway.
    }
    setLoginAt(null);
    setUser(null);
  }, []);

  /** Stores a login response profile (from `useLogin`) as the session. */
  const setSession = useCallback((profile, token = null) => {
    if (!profile) return;
    const now = new Date().toISOString();
    let stamp = now;
    try {
      stamp = setLoggedUser(profile, token) || now;
    } catch {
      // Private mode / quota — keep the in-memory session anyway.
    }
    setSessionExpired(false);
    setLoginAt(stamp);
    setUser(profile);
  }, []);

  const logout = useCallback(() => {
    // Revoke the refresh token server-side, but never block the local sign-out.
    const refreshToken = getStorageData()?.refresh_token;
    if (refreshToken) apiLogout(refreshToken).catch(() => {});
    clearSession();
    setSessionExpired(false);
  }, [clearSession]);

  // The API layer signals rejected sessions so we can sign out consistently.
  useEffect(() => {
    const handle = () => {
      setSessionExpired(true);
      clearSession();
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handle);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handle);
  }, [clearSession]);

  const permissions = useMemo(() => readPermissions(user), [user]);
  const roles = useMemo(() => readRoles(user), [user]);

  const hasPermission = useCallback(
    (code) => {
      if (!code) return true;
      // Permissive until the API starts sending permissions.
      if (permissions.length === 0) return true;
      if (permissions.includes("*")) return true;
      return permissions.includes(code);
    },
    [permissions],
  );

  const hasAnyPermission = useCallback(
    (codes = []) => codes.some((code) => hasPermission(code)),
    [hasPermission],
  );

  const hasRole = useCallback((role) => (role ? roles.includes(role) : true), [roles]);

  const displayName = user?.name || user?.email || "Guest";

  const value = useMemo(
    () => ({
      user,
      profile: user,
      displayName,
      loginAt,
      sessionExpired,
      isAuthenticated: Boolean(user),
      setSession,
      clearSession,
      logout,
      permissions,
      roles,
      hasPermission,
      hasAnyPermission,
      hasRole,
    }),
    [
      clearSession,
      displayName,
      hasAnyPermission,
      hasPermission,
      hasRole,
      loginAt,
      logout,
      permissions,
      roles,
      sessionExpired,
      setSession,
      user,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppProvider;
