import cx from "../lib/cx";
import {
  IconCheckCircle,
  IconClose,
  IconInfo,
  IconWarning,
  IconXCircle,
} from "../icons";

/** Default icon per variant (override per notice with `icon`, `null` to hide). */
const DEFAULT_ICONS = {
  success: <IconCheckCircle size={15} />,
  danger: <IconXCircle size={15} />,
  warning: <IconWarning size={15} />,
  info: <IconInfo size={15} />,
  help: <IconInfo size={15} />,
  neutral: <IconInfo size={15} />,
  primary: <IconInfo size={15} />,
};

/**
 * AppNotice — full-width notice bar pinned to the very top of the application
 * (login screen and app shell both render it).
 *
 *   <AppNotice
 *     notices={[
 *       { id: "stock", variant: "warning", message: "Three items are low on stock." },
 *       { id: "ok", variant: "success", message: "Prices synced.", onClose: dismiss },
 *     ]}
 *   />
 *
 * Variants reuse the shared `alert-*` colour tokens (so "warning" paints the
 * yellow bar). Each line scrolls horizontally when its text overflows, and the
 * bar itself scrolls vertically when many lines stack up.
 * Props: notices ([{ id, variant, message, icon, onClose }]), enabled (boolean,
 * default true), hidden, className.
 */
const AppNotice = ({
  notices = [],
  enabled = true,
  hidden = false,
  className = null,
}) => {
  const lines =
    enabled && Array.isArray(notices) ? notices.filter(Boolean) : [];

  if (lines.length === 0) return null;

  return (
    <div
      className={cx("app-notice", className, hidden && "d-none")}
      role="region"
      aria-label="Notices"
    >
      {lines.map((notice, index) => {
        const variant = notice.variant || "warning";
        const icon =
          notice.icon === undefined ? DEFAULT_ICONS[variant] : notice.icon;

        return (
          <div
            key={notice.id ?? index}
            role="alert"
            className={cx("app-notice-line", `alert-${variant}`)}
          >
            {icon && (
              <span className="app-notice-icon" aria-hidden="true">
                {icon}
              </span>
            )}

            <span className="app-notice-text">{notice.message}</span>

            {notice.onClose && (
              <button
                type="button"
                className="app-notice-close"
                aria-label="Dismiss notice"
                onClick={notice.onClose}
              >
                <IconClose size={13} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default AppNotice;
