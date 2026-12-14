import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  IconCheckCircle,
  IconClose,
  IconInfo,
  IconWarning,
} from '@/icons/index.jsx';

const ALERT_ICONS = {
  danger: <IconWarning size={16} />,
  warning: <IconWarning size={16} />,
  success: <IconCheckCircle size={16} />,
  info: <IconInfo size={16} />,
};

const AlertContext = createContext(null);

/**
 * Global one-at-a-time alert, rendered above the app like the toast stack.
 * `useAlert()` returns `{ show, hide, danger, success, info, warning }`;
 * calling a helper with an empty message clears the current alert.
 */
export function AlertProvider({ children }) {
  const [alert, setAlert] = useState(null);

  const show = useCallback((text, variant = 'danger') => {
    if (text === undefined || text === null || text === '') {
      setAlert(null);
      return;
    }
    setAlert({ text, variant });
  }, []);

  const hide = useCallback(() => setAlert(null), []);

  // The toast stack moves down while an alert shows at the top center.
  useEffect(() => {
    document.body.classList.toggle('has-alert', Boolean(alert));
    return () => document.body.classList.remove('has-alert');
  }, [alert]);

  const value = useMemo(
    () => ({
      show,
      hide,
      danger: (text) => show(text, 'danger'),
      success: (text) => show(text, 'success'),
      info: (text) => show(text, 'info'),
      warning: (text) => show(text, 'warning'),
    }),
    [show, hide],
  );

  return (
    <AlertContext.Provider value={value}>
      {children}
      {alert && (
        <div className="alert-context" role="presentation">
          <div
            className={`alert alert-${alert.variant}`}
            role={alert.variant === 'danger' ? 'alert' : 'status'}
          >
            <span className="alert-icon">{ALERT_ICONS[alert.variant]}</span>
            <span className="alert-message">{alert.text}</span>
            <button
              type="button"
              className="alert-close"
              aria-label="Dismiss alert"
              onClick={hide}
            >
              <IconClose size={16} />
            </button>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}

export function useAlert() {
  const context = useContext(AlertContext);
  if (!context) throw new Error('useAlert must be used inside AlertProvider');
  return context;
}
