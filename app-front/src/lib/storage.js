/**
 * One localStorage object for the whole app.
 *
 * Everything is stored under a single key, `coop_26`, as one object:
 *   { session, sidebarHidden, menuOpen, openGroups }
 *
 * Use `getItem` / `setItem` for one value, and `clearStorage` on logout.
 */
const STORAGE_KEY = 'coop_26';

function readAll() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

/** Reads one value from the stored object, or `fallback` when it is not set. */
export function getItem(key, fallback = null) {
  const data = readAll();
  return key in data ? data[key] : fallback;
}

/** Writes one value into the stored object and keeps the other values. */
export function setItem(key, value) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readAll(), [key]: value }));
}

/** Removes the whole stored object. Use it on logout. */
export function clearStorage() {
  localStorage.removeItem(STORAGE_KEY);
}
