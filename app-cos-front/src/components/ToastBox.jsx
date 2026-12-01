import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import cx from "../lib/cx";

const ToastContext = createContext(null);

/** How long the exit animations run before the toast is unmounted: the toast
 * fades for `--motion-exit` (`toast-out`) while its slot closes the gap
 * (`toast-slot-out`, 0.06s delay + `--motion-exit`). Kept as a timer rather
 * than `onAnimationEnd` so the toast still disappears when animations are
 * disabled (reduced motion). */
const EXIT_MS = 300;

/** Toast API: `const toast = useToast(); toast.success("Saved");` */
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within <ToastBox>");
  }
  return context;
};

const ICONS = {
  primary: "M8 1a7 7 0 100 14A7 7 0 008 1zm0 3.2a.9.9 0 110 1.8.9.9 0 010-1.8zM7.2 7h1.6v4.6H7.2z",
  success: "M6.4 11.2L3 7.8l1.1-1.1 2.3 2.3 5.4-5.4L13 4.7z",
  danger: "M8 1a7 7 0 100 14A7 7 0 008 1zm-.8 3h1.6v5H7.2zm0 6h1.6v1.6H7.2z",
  warning: "M8 1L1 14h14L8 1zm-.8 5h1.6v4H7.2zm0 5h1.6v1.6H7.2z",
  info: "M8 1a7 7 0 100 14A7 7 0 008 1zm-.8 3h1.6v1.6H7.2zm0 3h1.6v5H7.2z",
  help: "M8 1a7 7 0 100 14A7 7 0 008 1zm-.9 3.4a2.4 2.4 0 012.4 2.4c0 1.3-1 1.7-1.5 2.2-.2.2-.3.4-.3.7v.2H6.4v-.3c0-.7.3-1.2.9-1.7.4-.3.7-.5.7-1a1 1 0 00-2 0H4.7a2.4 2.4 0 012.4-2.5zM7.2 11h1.6v1.6H7.2z",
  neutral: "M8 1a7 7 0 100 14A7 7 0 008 1zm0 3.2a.9.9 0 110 1.8.9.9 0 010-1.8zM7.2 7h1.6v4.6H7.2z",
};

/**
 * ToastBox — provider + viewport for floating notifications.
 *
 *   <ToastBox><App /></ToastBox>
 *   const toast = useToast();
 *   toast.show({ variant: "success", summary: "Saved", detail: "PR #12" });
 *
 * Props: children, position, life, hidden.
 */
const ToastBox = ({
  children,
  position = "top-center",
  life = 5000,
  hidden = false,
}) => {
  const [messages, setMessages] = useState([]);
  const timers = useRef(new Map());
  const exitTimers = useRef(new Map());
  const counter = useRef(0);

  /** Takes a toast off screen for good. */
  const drop = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    const exitTimer = exitTimers.current.get(id);
    if (exitTimer) {
      clearTimeout(exitTimer);
      exitTimers.current.delete(id);
    }
    setMessages((previous) => previous.filter((message) => message.id !== id));
  }, []);

  /** Starts the exit animation; `drop` unmounts the toast when it finishes. */
  const remove = useCallback(
    (id) => {
      if (exitTimers.current.has(id)) return; // already on its way out

      const timer = timers.current.get(id);
      if (timer) {
        clearTimeout(timer);
        timers.current.delete(id);
      }

      setMessages((previous) =>
        previous.map((message) =>
          message.id === id ? { ...message, leaving: true } : message,
        ),
      );
      exitTimers.current.set(id, setTimeout(() => drop(id), EXIT_MS));
    },
    [drop],
  );

  // Never leave a timer behind when the provider goes away.
  useEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer));
      exitTimers.current.forEach((timer) => clearTimeout(timer));
    },
    [],
  );

  const show = useCallback(
    (message = {}) => {
      counter.current += 1;
      const id = counter.current;
      const variant = message.variant || "primary";
      setMessages((previous) => [...previous, { ...message, id, variant }]);

      const duration = message.life ?? life;
      if (duration) {
        timers.current.set(id, setTimeout(() => remove(id), duration));
      }
      return id;
    },
    [life, remove],
  );

  const clear = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current.clear();
    exitTimers.current.forEach((timer) => clearTimeout(timer));
    exitTimers.current.clear();
    setMessages([]);
  }, []);

  const value = useMemo(() => {
    const api = (variant) => (summary, detail, lifeOverride) =>
      show({ variant, summary, detail, life: lifeOverride });
    return {
      show,
      clear,
      success: api("success"),
      danger: api("danger"),
      warning: api("warning"),
      info: api("info"),
      help: api("help"),
      primary: api("primary"),
    };
  }, [show, clear]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {messages.length > 0 &&
        createPortal(
          <div
            className={cx(
              "toastbox",
              `toastbox-${position}`,
              hidden && "d-none",
            )}
          >
            {messages.map((message) => (
              /* The slot owns the spacing and collapses itself on exit, so the
                 toasts below glide up instead of jumping. */
              <div
                key={message.id}
                className={cx("toast-slot", message.leaving && "is-leaving")}
              >
                <div
                  className={cx("toast", `toast-${message.variant}`, message.leaving && "is-leaving")}
                  role="alert"
                  aria-live="assertive"
                >
                  <span className="toast-icon" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="16" height="16">
                      <path d={ICONS[message.variant] || ICONS.primary} fill="currentColor" />
                    </svg>
                  </span>
                  <div className="toast-text">
                    {message.summary && <p className="toast-summary">{message.summary}</p>}
                    {message.detail && <p className="toast-detail">{message.detail}</p>}
                  </div>
                  <button
                    type="button"
                    className="toast-close"
                    aria-label="Dismiss"
                    onClick={() => remove(message.id)}
                  >
                    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                      <path
                        d="M4 4l8 8M12 4l-8 8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
};

export default ToastBox;
