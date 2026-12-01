/**
 * API client — single place for base URL, auth headers and response shaping.
 *
 * Ported 1:1 from `api_old.js` (kept in the repo as a reference). Two methods
 * only, both POST:
 *   apiLogin(options)              -> sign in + persist the session
 *   apiRequest(endpoint, options)  -> every other call, binds the two
 *                                     session fields (USER_ID / MASTER_ID)
 *                                     taken from the stored user
 *                                     (a.USERS_ID, b.USERS_MASTR)
 *
 * Every call resolves (never throws) to a consistent envelope:
 *   { SUCCESS, ROWS, MESSAGE, DynamicData }
 * so callers can branch on SUCCESS without try/catch noise.
 */
import { getStorageData, setStorageData } from "./storage";

export const SESSION_EXPIRED_EVENT = "app:session-expired";

// Local API used for development.
const BASE_URL = "https://localhost:7209/api/";
// Live API used for production.
const BASE_URL_live = "https://www.example.live/api/";

const notifySessionExpired = (message) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(SESSION_EXPIRED_EVENT, {
      detail: { message: message || "Your session has ended. Please sign in again." },
    }),
  );
};

const apiUrl = (endpoint) => `${BASE_URL}${String(endpoint || "").replace(/^\//, "")}`;

/** Bare envelope used by every early return. */
const fail = (message, { rows = 0, dynamicData = [] } = {}) => ({
  SUCCESS: false,
  ROWS: rows,
  MESSAGE: message,
  DynamicData: dynamicData,
});

/**
 * Accepts either `{ body }` (api_old shape) or a bare credentials object, so
 * both `apiLogin({ body })` and `apiLogin({ email, password })` work.
 */
const readBody = (options) => {
  if (!options) return {};
  if (options.body && typeof options.body === "object") return options.body;
  return options;
};

/** Login — mirrors `api_old.js` and stores the session on success. */
const apiLogin = async (options) => {
  const endpoint = "v1/auth/Staff/Login";
  const url = apiUrl(endpoint);
  const incomingBody = readBody(options);

  const config = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(incomingBody),
  };

  try {
    const response = await fetch(url, config);

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      if (response.status === 401) {
        notifySessionExpired(data?.MESSAGE || "Your login session has expired.");
      }
      return fail(
        data?.MESSAGE || `Request failed with status ${response.status}`,
        { dynamicData: data || null },
      );
    }

    if (data?.SUCCESS && data.ROWS > 0) {
      // Persist the whole login payload through the storage helper.
      setStorageData({ users: data.DynamicData?.[0] ?? null });
      setStorageData({ bsins: data.bsins ?? "cg-it-bsins-id" });
      setStorageData({ menus: data.menus ?? [] });
      setStorageData({ token: data.token ?? data.DynamicData?.[0]?.token ?? "cg-it-jwt-token" });
    }

    return data;
  } catch (error) {
    return fail(error?.message || "Network error", { dynamicData: null });
  }
};

/**
 * General request — POST only. Always binds the two session fields
 * USER_ID (a.USERS_ID) and MASTER_ID (a.USERS_MASTR) from storage.
 */
const apiRequest = async (endpoint, options = {}) => {
  const url = apiUrl(endpoint);

  const stored = getStorageData();
  const storedUser = stored?.users;

  if (!storedUser) {
    notifySessionExpired("Your session has ended. Please sign in again.");
    return fail("Unauthorized access, login again to start session");
  }

  const incomingBody = { ...readBody(options) };
  // Always bind the two session fields.
  incomingBody.MASTER_ID = storedUser.USERS_MASTR;
  incomingBody.USER_ID = storedUser.USERS_ID;

  const config = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${stored?.token || storedUser.token || ""}`,
    },
    body: JSON.stringify(incomingBody),
  };

  try {
    const response = await fetch(url, config);
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      if (response.status === 401) {
        notifySessionExpired(data?.MESSAGE || "Your login session has expired.");
        return fail("Unauthorized access, login again to start session");
      }
      if (response.status === 502) {
        return fail("Unable to connect. Please check your internet and try again.");
      }
      return fail(data?.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    return fail(error?.message || "Network error");
  }
};

export { apiLogin, apiRequest };
