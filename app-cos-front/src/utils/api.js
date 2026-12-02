/**
 * COS API client.
 *
 * The Express API returns `{ data, error, meta }` and authenticates with a
 * bearer access token plus a rotating refresh token. Every request goes through
 * here so pages never touch fetch or localStorage directly.
 *
 * Base URL: `VITE_API_URL` when set (see .env), otherwise the local API.
 */
import { clearStorageData, getStorageData, setStorageData } from "./storage";

export const SESSION_EXPIRED_EVENT = "app:session-expired";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:3001/api/v1"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { code = "REQUEST_FAILED", status = 0, details = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

const notifySessionExpired = (message) => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(SESSION_EXPIRED_EVENT, {
      detail: { message: message || "Your session has ended. Please sign in again." },
    }),
  );
};

const urlFor = (endpoint) => {
  const path = String(endpoint || "").replace(/^\/+/, "");
  return `${API_BASE}/${path}`;
};

let refreshInFlight = null;

/**
 * Trades the stored refresh token for a new access token. Resolves true when
 * the session is usable again; false when the refresh token is missing or dead.
 */
export const refreshSession = async () => {
  if (refreshInFlight) return refreshInFlight;

  const stored = getStorageData();
  if (!stored.refresh_token) return false;

  refreshInFlight = (async () => {
    try {
      const response = await fetch(urlFor("auth/refresh"), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ refreshToken: stored.refresh_token }),
      });
      if (!response.ok) return false;

      const payload = await response.json().catch(() => null);
      const data = payload?.data;
      if (!data?.accessToken || !data?.refreshToken) return false;

      setStorageData({ token: data.accessToken, refresh_token: data.refreshToken });
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    refreshInFlight = null;
  });

  return refreshInFlight;
};

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Core request. Returns the full envelope `{ data, error, meta }`, attaches the
 * bearer token, and retries once after a successful token refresh.
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = "GET",
    body = undefined,
    auth = true,
    retry = true,
    headers: extraHeaders = {},
  } = options;

  const stored = getStorageData();
  const headers = { Accept: "application/json", ...extraHeaders };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && stored.token) headers.Authorization = `Bearer ${stored.token}`;

  let response;
  try {
    response = await fetch(urlFor(endpoint), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    throw new ApiError(error?.message || "Network error", { code: "NETWORK_ERROR" });
  }

  if (response.status === 401 && auth && retry) {
    const refreshed = await refreshSession();
    if (refreshed) {
      return apiRequest(endpoint, { ...options, retry: false });
    }
    clearStorageData();
    notifySessionExpired();
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    const error = payload?.error || {};
    throw new ApiError(error.message || `Request failed (${response.status})`, {
      code: error.code || "REQUEST_FAILED",
      status: response.status,
      details: error.details || null,
    });
  }

  return payload ?? { data: null, error: null, meta: null };
}

/** Convenience wrappers that return just the `data` payload. */
export const apiGet = async (endpoint, options) =>
  (await apiRequest(endpoint, { ...options, method: "GET" }))?.data;

export const apiPost = async (endpoint, body, options) =>
  (await apiRequest(endpoint, { ...options, method: "POST", body }))?.data;

export const apiPut = async (endpoint, body, options) =>
  (await apiRequest(endpoint, { ...options, method: "PUT", body }))?.data;

export const apiPatch = async (endpoint, body, options) =>
  (await apiRequest(endpoint, { ...options, method: "PATCH", body }))?.data;

/** Sign in. The caller stores the returned tokens with the session. */
export const apiLogin = async ({ email, password, societyId }) =>
  (
    await apiRequest("auth/login", {
      method: "POST",
      auth: false,
      retry: false,
      body: { email, password, ...(societyId ? { societyId } : {}) },
    })
  )?.data;

/** Revoke the refresh token server-side (best effort). */
export const apiLogout = async (refreshToken) =>
  apiRequest("auth/logout", {
    method: "POST",
    body: { refreshToken },
  });

export { API_BASE };
