import cx from "../lib/cx";
import { resolveVariant } from "./Button";
import {
  IconCheckCircle,
  IconClose,
  IconInfo,
  IconWarning,
  IconXCircle,
} from "../icons";

/** Default icon per variant (override with the `icon` prop, `null` to hide). */
const DEFAULT_ICONS = {
  success: <IconCheckCircle size={16} />,
  danger: <IconXCircle size={16} />,
  warning: <IconWarning size={16} />,
  info: <IconInfo size={16} />,
  help: <IconInfo size={16} />,
  neutral: <IconInfo size={16} />,
  primary: <IconInfo size={16} />,
};

/**
 * Alert — inline, persistent message (ToastBox is transient only).
 *
 *   <Alert variant="warning" title="Low stock" closable onClose={dismiss}>
 *     Two items are at or below their reorder level.
 *   </Alert>
 *
 * Props: variant (primary|danger|warning|success|info|help|neutral), severity
 * (alias), title, children (message), icon, actions, closable, onClose, size
 * (sm|md|lg), hidden, className.
 */
const Alert = ({
  variant = "info",
  severity = null,
  title = null,
  children = null,
  icon = undefined,
  actions = null,
  closable = false,
  onClose = null,
  size = "md",
  hidden = false,
  className = null,
  ...rest
}) => {
  const resolved = resolveVariant(variant, severity);
  const resolvedIcon = icon === undefined ? DEFAULT_ICONS[resolved] : icon;

  return (
    <div
      role="alert"
      className={cx(
        "alert",
        `alert-${resolved}`,
        size !== "md" && `alert-${size}`,
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {resolvedIcon && (
        <span className="alert-icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      )}

      <div className="alert-body">
        {title && <p className="alert-title">{title}</p>}
        {children && <div className="alert-message">{children}</div>}
        {actions && <div className="alert-actions">{actions}</div>}
      </div>

      {closable && (
        <button
          type="button"
          className="alert-close"
          aria-label="Dismiss"
          onClick={onClose}
        >
          <IconClose size={13} />
        </button>
      )}
    </div>
  );
};

export default Alert;
