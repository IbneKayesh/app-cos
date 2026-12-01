import { useCallback, useMemo, useRef, useState } from "react";
import { useUI } from "@/context/AppUIContext";

/** Maximum number of windows that can be open at once (minimized ones count). */
export const MAX_DESKTOP_WINDOWS = 5;

/** Cascade offsets for stacked windows (a new window opens slightly right and
 * down from the one before it, then the pattern wraps). */
const SHIFT_STEPS = 6;

/**
 * useDesktopWindows — state for the Desktop UI mode window manager.
 *
 * Windows are keyed by their menu link, so opening the same menu twice brings
 * the existing window forward instead of stacking a duplicate. `activeId` is
 * derived from the stacking order, and minimized windows are skipped when
 * deciding which window is in front.
 *
 * Up to `MAX_DESKTOP_WINDOWS` (minimized ones included) can be open; asking for
 * another shows a warning until one is closed.
 *
 * Turning the mode off (Settings -> UI mode -> Web) closes everything.
 */
const useDesktopWindows = (enabled = false) => {
  const { showToast } = useUI();
  const [windows, setWindows] = useState([]);
  const [wasEnabled, setWasEnabled] = useState(enabled);
  const zRef = useRef(1);
  const shiftRef = useRef(0);

  /*
   * Closing the mode throws the open windows away. Adjusting state while
   * rendering is React's recommended way to react to a changing prop; an
   * effect would render once with the old windows still on screen and then
   * again after clearing them.
   */
  if (wasEnabled !== enabled) {
    setWasEnabled(enabled);
    if (!enabled) setWindows([]);
  }

  /** Brings a window to the front, restoring it if it was minimized. */
  const focusWindow = useCallback((id) => {
    if (!id) return;
    zRef.current += 1;
    const z = zRef.current;

    setWindows((current) =>
      current.map((win) =>
        win.id === id ? { ...win, minimized: false, z } : win,
      ),
    );
  }, []);

  /** Opens a menu page in a window, or focuses the one already open. */
  const openWindow = useCallback(
    (page = {}) => {
      const path = String(page.path || "").trim();
      if (!path) return;

      // Reopening a page that is already open just brings that window forward.
      if (windows.some((win) => win.id === path)) {
        focusWindow(path);
        return;
      }

      if (windows.length >= MAX_DESKTOP_WINDOWS) {
        showToast(
          `You can open up to ${MAX_DESKTOP_WINDOWS} windows at a time. Close one first.`,
          { type: "warning" },
        );
        return;
      }

      zRef.current += 1;
      const z = zRef.current;
      const shift = shiftRef.current % SHIFT_STEPS;
      shiftRef.current += 1;

      setWindows((current) => {
        // The closure above can be a render behind, so re-check both guards
        // against the live list before adding a window.
        if (current.some((win) => win.id === path)) return current;
        if (current.length >= MAX_DESKTOP_WINDOWS) return current;

        return [
          ...current,
          {
            id: path,
            path,
            label: page.label || path,
            icon: page.icon || null,
            minimized: false,
            maximized: false,
            z,
            shift,
          },
        ];
      });
    },
    [focusWindow, showToast, windows],
  );

  const closeWindow = useCallback((id) => {
    setWindows((current) => current.filter((win) => win.id !== id));
  }, []);

  const minimizeWindow = useCallback((id) => {
    setWindows((current) =>
      current.map((win) => (win.id === id ? { ...win, minimized: true } : win)),
    );
  }, []);

  /** Maximize <-> restore, and bring the window forward either way. */
  const toggleMaximizeWindow = useCallback((id) => {
    zRef.current += 1;
    const z = zRef.current;

    setWindows((current) =>
      current.map((win) =>
        win.id === id
          ? { ...win, maximized: !win.maximized, minimized: false, z }
          : win,
      ),
    );
  }, []);

  // The front-most window among the ones that are not minimized.
  const activeId = useMemo(() => {
    let front = null;

    for (const win of windows) {
      if (win.minimized) continue;
      if (!front || win.z > front.z) front = win;
    }

    return front?.id || null;
  }, [windows]);

  return {
    windows,
    activeId,
    openWindow,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
  };
};

export default useDesktopWindows;
