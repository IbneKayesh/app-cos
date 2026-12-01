import { useCallback, useEffect, useState } from "react";
import { getAppSettings, setAppSettings } from "@/utils/storage";

/** The element currently in full screen (with the Safari/WebKit fallback). */
const getFullscreenElement = () =>
  typeof document === "undefined"
    ? null
    : document.fullscreenElement || document.webkitFullscreenElement || null;

const enterFullscreen = (element) =>
  element.requestFullscreen?.() || element.webkitRequestFullscreen?.();

const exitFullscreen = () =>
  document.exitFullscreen?.() || document.webkitExitFullscreen?.();

/**
 * useFullscreen — toggle the whole app (the document) in and out of full
 * screen, for the topbar button.
 *
 *   const { isFullscreen, isSupported, toggleFullscreen } = useFullscreen();
 *
 * `isFullscreen` follows the browser (including Esc / F11), so the icon stays
 * in step. `isSupported` is false on iOS Safari, where the API is missing.
 *
 * The choice is remembered in the device-local settings (`fullscreen`), so the
 * app comes back full screen after a reload. Browsers only grant full screen
 * from a user gesture, so the restore happens on the first click/keypress
 * rather than during load.
 */
const useFullscreen = ({ target = null, persist = true } = {}) => {
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(getFullscreenElement()));
  // Read once: the preference only matters when this hook mounts (a reload).
  const [resumeFullscreen] = useState(() => Boolean(persist && getAppSettings().fullscreen));

  const remember = useCallback(
    (value) => {
      if (!persist) return;
      if (getAppSettings().fullscreen === value) return;
      setAppSettings({ fullscreen: value });
    },
    [persist],
  );

  useEffect(() => {
    const handleChange = () => {
      const active = Boolean(getFullscreenElement());
      setIsFullscreen(active);
      remember(active);
    };

    document.addEventListener("fullscreenchange", handleChange);
    // Safari/older WebKit only fires the prefixed event.
    document.addEventListener("webkitfullscreenchange", handleChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleChange);
      document.removeEventListener("webkitfullscreenchange", handleChange);
    };
  }, [remember]);

  // Come back full screen on the first gesture after a reload (the earliest
  // moment a browser allows a request without a direct click on the button).
  useEffect(() => {
    if (!resumeFullscreen || isFullscreen) return undefined;

    const restore = () => {
      enterFullscreen(target || document.documentElement)?.catch?.(() => {
        // Denied (no gesture, or an iframe without fullscreen permission).
      });
    };

    document.addEventListener("pointerdown", restore, { once: true });
    document.addEventListener("keydown", restore, { once: true });
    return () => {
      document.removeEventListener("pointerdown", restore);
      document.removeEventListener("keydown", restore);
    };
  }, [isFullscreen, resumeFullscreen, target]);

  const isSupported =
    typeof document !== "undefined" &&
    Boolean(document.fullscreenEnabled ?? document.webkitFullscreenEnabled);

  const toggleFullscreen = useCallback(async () => {
    const element = target || document.documentElement;
    try {
      if (getFullscreenElement()) {
        await exitFullscreen();
      } else {
        await enterFullscreen(element);
      }
    } catch {
      // Browsers reject the request outside a user gesture or inside an iframe.
    }
  }, [target]);

  return { isFullscreen, isSupported, toggleFullscreen };
};

export default useFullscreen;
