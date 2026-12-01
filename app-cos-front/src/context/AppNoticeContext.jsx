import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { isPrivateMode } from "@/lib/privateMode";
import { getAppSettings, subscribeStorage } from "@/utils/storage";

const AppNoticeContext = createContext(null);

const DISMISSED_KEY = "mrp:notice:browser-private-mode-dismissed";
const BROWSER_NOTICE_ID = "browser-private-mode";
const OFFLINE_NOTICE_ID = "network-offline";

/** Built-in text, used when Settings > Appearance > "Notice message" is blank. */
export const BROWSER_NOTICE_MESSAGE =
  "You are opening this app in a normal window. Try opening it in an " +
  "incognito / private browser.";

const OFFLINE_NOTICE_MESSAGE = "You are offline. Changes may not be saved. Check your Internet connection.";

const readDismissed = () => {
  try {
    return window.sessionStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
};

const persistDismissed = () => {
  try {
    window.sessionStorage.setItem(DISMISSED_KEY, "1");
  } catch {
    // Ignore — dismissal just won't survive a reload.
  }
};

/**
 * useAppNotice — read and manage the application-wide notice bar.
 *
 *   const { notices, addNotice, removeNotice } = useAppNotice();
 *   const id = addNotice({ variant: "warning", message: "Unsaved changes" });
 *   removeNotice(id);
 *
 * Notices are keyed by `id`: adding an existing id updates that line instead of
 * duplicating it. Rendering is handled by <AppNoticeHost/>, so pages only have
 * to register and remove their messages.
 */
export const useAppNotice = () => {
  const context = useContext(AppNoticeContext);
  if (!context) {
    throw new Error("useAppNotice must be used within <AppNoticeProvider>");
  }
  return context;
};

/**
 * AppNoticeProvider — owns the app-wide notice list and the built-in notices:
 *
 *   - Browser private-mode hint (shown only in a normal window; dismissible for
 *     the tab session).
 *   - Offline/online status (danger bar while `navigator.onLine` is false).
 *
 * Wrap the router once (see App.jsx); render <AppNoticeHost/> inside the shell
 * and the login page to display them.
 */
export const AppNoticeProvider = ({ children }) => {
  const [notices, setNotices] = useState([]);
  const counter = useRef(0);

  // Settings > Appearance > "Notice board" turns the whole bar on/off, and
  // "Notice message" overrides the built-in browser notice text.
  const [enabled, setEnabled] = useState(
    () => getAppSettings().notice_enabled !== false,
  );
  const [customMessage, setCustomMessage] = useState(
    () => getAppSettings().notice_message || "",
  );

  useEffect(
    () =>
      subscribeStorage(() => {
        const settings = getAppSettings();
        setEnabled(settings.notice_enabled !== false);
        setCustomMessage(settings.notice_message || "");
      }),
    [],
  );

  const browserMessage = customMessage.trim() || BROWSER_NOTICE_MESSAGE;

  const addNotice = useCallback((notice) => {
    const id = notice.id || `app-notice-${(counter.current += 1)}`;

    setNotices((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index === -1) return [...current, { ...notice, id }];

      const next = [...current];
      next[index] = { ...next[index], ...notice, id };
      return next;
    });

    return id;
  }, []);

  const removeNotice = useCallback((id) => {
    setNotices((current) => current.filter((item) => item.id !== id));
  }, []);

  // Browser private-mode hint (best-effort detection; silent in private mode).
  useEffect(() => {
    // Skip the (relatively costly) detection entirely while the bar is off.
    if (!enabled || readDismissed()) return undefined;

    let active = true;

    isPrivateMode().then((isPrivate) => {
      if (!active || isPrivate) return;

      addNotice({
        id: BROWSER_NOTICE_ID,
        variant: "warning",
        message: BROWSER_NOTICE_MESSAGE,
        onClose: () => {
          persistDismissed();
          removeNotice(BROWSER_NOTICE_ID);
        },
      });
    });

    return () => {
      active = false;
    };
  }, [addNotice, enabled, removeNotice]);

  // Offline / online status.
  useEffect(() => {
    if (typeof navigator === "undefined") return undefined;

    const sync = () => {
      if (navigator.onLine) {
        removeNotice(OFFLINE_NOTICE_ID);
      } else {
        addNotice({
          id: OFFLINE_NOTICE_ID,
          variant: "danger",
          message: OFFLINE_NOTICE_MESSAGE,
        });
      }
    };

    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);

    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, [addNotice, removeNotice]);

  const value = useMemo(
    () => ({
      // While disabled the bar renders nothing, but notices keep being tracked
      // so re-enabling shows the current state (offline, unsaved, ...).
      // The browser line follows the Settings override without re-running
      // detection (its stored text stays the built-in default).
      notices: enabled
        ? notices.map((notice) =>
            notice.id === BROWSER_NOTICE_ID
              ? { ...notice, message: browserMessage }
              : notice,
          )
        : [],
      enabled,
      addNotice,
      removeNotice,
    }),
    [addNotice, browserMessage, enabled, notices, removeNotice],
  );

  return (
    <AppNoticeContext.Provider value={value}>
      {children}
    </AppNoticeContext.Provider>
  );
};

export default AppNoticeProvider;
