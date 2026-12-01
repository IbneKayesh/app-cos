import { detectIncognito } from "detectincognitojs";

/**
 * Private / incognito browsing detection that works across Chrome, Edge,
 * Firefox and Safari.
 *
 * The heavy lifting is done by `detectincognitojs` (MIT), which runs a
 * per-engine test:
 *
 *   - Chromium (Chrome/Edge/Opera/Brave): compares IndexedDB commit timing for
 *     `durability: "strict"` vs `"relaxed"`. Incognito uses an in-memory backend
 *     where the strict fsync is a no-op, so the ratio is ~1; on disk it is > 1.3.
 *   - Firefox: `navigator.storage.getDirectory()` throws a "Security error" in
 *     private tabs (fallback: IndexedDB `open()` failing with InvalidStateError).
 *   - Safari (macOS + iOS): FileSystem / IndexedDB Blob checks, then the legacy
 *     localStorage probe.
 *
 * If the library cannot identify the browser (it rejects), we fall back to a
 * best-effort storage probe so the app degrades gracefully.
 *
 * Detection is a UX hint, never a security boundary.
 */

/** Best-effort fallback for browsers `detectincognitojs` doesn't recognise. */
const heuristicProbe = async () => {
  try {
    const key = "__private_mode_test__";
    window.localStorage.setItem(key, "1");
    window.localStorage.removeItem(key);
  } catch {
    return true;
  }

  try {
    if (!window.indexedDB) return true;

    await new Promise((resolve, reject) => {
      const request = window.indexedDB.open("__private_mode_test__");
      const timer = window.setTimeout(
        () => reject(new Error("indexedDB timeout")),
        800,
      );

      request.onerror = () => {
        window.clearTimeout(timer);
        reject(request.error);
      };
      request.onsuccess = () => {
        window.clearTimeout(timer);
        request.result.close();
        window.indexedDB.deleteDatabase("__private_mode_test__");
        resolve();
      };
    });
  } catch {
    return true;
  }

  if (navigator.storage?.estimate) {
    try {
      const { quota } = await navigator.storage.estimate();
      if (typeof quota === "number" && quota > 0 && quota < 50 * 1024 * 1024) {
        return true;
      }
    } catch {
      // Ignore — quota probing is optional.
    }
  }

  return false;
};

// Detection is cached: the result can't change within a page load, and callers
// (notice bar, sign-in guard) shouldn't each pay for the ~1s Chromium test.
let cachedResult = null;
let inflight = null;

/** Resolves `true` when the current session looks private/incognito. */
export const isPrivateMode = async () => {
  if (typeof window === "undefined") return false;
  if (cachedResult !== null) return cachedResult;

  if (!inflight) {
    inflight = (async () => {
      try {
        const result = await detectIncognito();
        return Boolean(result?.isPrivate);
      } catch {
        return heuristicProbe();
      }
    })().then((value) => {
      cachedResult = value;
      inflight = null;
      return value;
    });
  }

  return inflight;
};

export default isPrivateMode;
