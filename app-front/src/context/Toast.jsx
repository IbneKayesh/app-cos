import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { IconCheckCircle, IconClose, IconWarning } from '@/icons/index.jsx';

const ToastContext = createContext(null);
const DURATION = 4000;
let nextId = 0;

const TOAST_ICONS = {
  success: <IconCheckCircle size={16} />,
  error: <IconWarning size={16} />,
};

/**
 * Toast stack at the top right. A toast closes itself after 4 seconds; moving
 * the mouse over it pauses the count and the timer bar until the mouse leaves.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const clear = useCallback((id) => {
    const entry = timers.current.get(id);
    if (entry?.handle) clearTimeout(entry.handle);
    timers.current.delete(id);
  }, []);

  const dismiss = useCallback(
    (id) => {
      clear(id);
      setToasts((current) => current.filter((toast) => toast.id !== id));
    },
    [clear],
  );

  const schedule = useCallback(
    (id, ms) => {
      const handle = setTimeout(() => dismiss(id), ms);
      timers.current.set(id, { handle, remaining: ms, startedAt: Date.now() });
    },
    [dismiss],
  );

  const show = useCallback(
    (message, type = 'success') => {
      const id = (nextId += 1);
      setToasts((current) => [...current, { id, message, type }]);
      schedule(id, DURATION);
    },
    [schedule],
  );

  const pause = useCallback((id) => {
    const entry = timers.current.get(id);
    if (!entry?.handle) return;
    clearTimeout(entry.handle);
    timers.current.set(id, {
      handle: null,
      remaining: entry.remaining - (Date.now() - entry.startedAt),
      startedAt: 0,
    });
  }, []);

  const resume = useCallback(
    (id) => {
      const entry = timers.current.get(id);
      if (!entry || entry.handle) return;
      schedule(id, Math.max(entry.remaining, 300));
    },
    [schedule],
  );

  const value = useMemo(
    () => ({
      show,
      success: (message) => show(message, 'success'),
      error: (message) => show(message, 'error'),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast toast-${toast.type}`}
            onMouseEnter={() => pause(toast.id)}
            onMouseLeave={() => resume(toast.id)}
          >
            <span className="toast-icon">{TOAST_ICONS[toast.type]}</span>
            <span className="toast-message">{toast.message}</span>
            <span className="toast-progress" aria-hidden="true" />
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => dismiss(toast.id)}
            >
              <IconClose size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}
