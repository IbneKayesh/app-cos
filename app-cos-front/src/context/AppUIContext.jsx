import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import ToastBox, { useToast } from "@/components/ToastBox";
import BusyOverlay from "@/components/BusyOverlay";
import { ConfirmProvider, useConfirm } from "@/components/Confirm";
import { getAppSettings, subscribeStorage } from "@/utils/storage";
import { applyUiScale, clearUiScale } from "@/lib/uiScale";

const UIContext = createContext(null);

/**
 * useUI — one hook for every cross-cutting UI affordance.
 *
 *   const { showToast, confirmBox, alertBox, isBusy, setIsBusy } = useUI();
 *
 *   const ok = await confirmBox({ title: "Post PR?", message: "...", variant: "danger" });
 *   if (!ok) return;
 *   setIsBusy(true);
 *   try {
 *     const response = await api(...);
 *     alertBox({ title: response.SUCCESS ? "Done" : "Error", message: response.MESSAGE, variant: response.SUCCESS ? "success" : "danger" });
 *     if (response.SUCCESS) showToast(response.MESSAGE, { type: "success" });
 *   } finally {
 *     setIsBusy(false);
 *   }
 */
export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error("useUI must be used within <UIProvider>");
  }
  return context;
};

/** Maps `showToast` shorthand types onto canonical variants. */
const TOAST_TYPES = {
  error: "danger",
  danger: "danger",
  warn: "warning",
  warning: "warning",
  success: "success",
  info: "info",
  help: "help",
  primary: "primary",
  neutral: "neutral",
};

/** Bridges ToastBox + ConfirmProvider into a single context. */
const UIStateProvider = ({ children }) => {
  const toast = useToast();
  const { confirm, alert } = useConfirm();
  const [isBusy, setIsBusy] = useState(false);

  const showToast = useCallback(
    (summary, options = {}) => {
      const type = options.type || options.variant || "primary";
      return toast.show({
        summary: summary ?? options.summary ?? "",
        detail: options.detail ?? options.message ?? null,
        variant: TOAST_TYPES[type] || "primary",
        life: options.life,
      });
    },
    [toast],
  );

  const confirmBox = useCallback(
    async (config = {}) => {
      const result = await confirm({
        header: config.title || "Confirmation",
        message: config.message || config.detail || "Are you sure?",
        acceptLabel: config.confirmText || "Yes",
        rejectLabel: config.cancelText || "No",
        variant: config.variant || "primary",
      });
      return result === true;
    },
    [confirm],
  );

  const alertBox = useCallback(
    (config = {}) =>
      alert({
        header: config.title || "Notice",
        message: config.message || config.detail || "",
        acceptLabel: config.confirmText || "OK",
        variant: config.variant || "info",
      }),
    [alert],
  );

  const value = useMemo(
    () => ({
      showToast,
      confirmBox,
      alertBox,
      isBusy,
      setIsBusy,
      setBusy: setIsBusy,
      toast,
      confirm,
      alert,
    }),
    [alert, alertBox, confirm, confirmBox, isBusy, showToast, toast],
  );

  return (
    <UIContext.Provider value={value}>
      {children}
      {/* App-wide veil for API calls (components/BusyOverlay is standalone and
          can be used per action too). */}
      <BusyOverlay open={isBusy} />
    </UIContext.Provider>
  );
};

/**
 * UIProvider — wrap the app once (inside AppProvider) to get toasts,
 * promise-based confirm/alert dialogs and the global busy overlay.
 *
 * The toast corner follows the `toast_position` setting (Settings >
 * Notifications) unless `toastPosition` is passed explicitly.
 */
export const UIProvider = ({ children, toastPosition = null, toastLife = 5000 }) => {
  const [settings, setSettings] = useState(getAppSettings);

  useEffect(() => subscribeStorage(() => setSettings(getAppSettings())), []);

  // UI scale (Settings > Layout) is device-local, so it applies to the login
  // screen too — it lives here rather than in the shell (Layout).
  useEffect(() => {
    applyUiScale(settings.ui_scale);
    return clearUiScale;
  }, [settings.ui_scale]);

  return (
    <ToastBox position={toastPosition || settings.toast_position} life={toastLife}>
      <ConfirmProvider>
        <UIStateProvider>{children}</UIStateProvider>
      </ConfirmProvider>
    </ToastBox>
  );
};

export default UIProvider;
