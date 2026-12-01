import { forwardRef, isValidElement, cloneElement } from "react";
import cx from "../lib/cx";
import { resolveVariant } from "./Button";

const renderIcon = (icon, className) => {
  if (!icon) return null;
  if (isValidElement(icon)) {
    return cloneElement(icon, { className: cx(icon.props.className, className) });
  }
  return <i className={cx(icon, className)} aria-hidden="true" />;
};

/**
 * Chip — lightweight, optionally dismissible label/token.
 *
 *   <Chip label="Approved" variant="success" />
 *   <Chip label="Sea" onRemove={() => ...} />
 *
 * Props: label, icon, variant (severity is the older spelling), outlined,
 * removable, onRemove, hidden, className.
 */
const Chip = forwardRef(function Chip(
  {
    label = null,
    icon = null,
    severity = null,
    variant = null,
    outlined = false,
    removable = false,
    onRemove = null,
    hidden = false,
    className = null,
    children,
    ...rest
  },
  ref,
) {
  const resolved = resolveVariant(variant, severity);
  const showRemove = removable || typeof onRemove === "function";

  return (
    <span
      ref={ref}
      className={cx(
        "chip",
        `chip-${resolved}`,
        outlined && "chip-outlined",
        className,
        hidden && "d-none",
      )}
      {...rest}
    >
      {renderIcon(icon, "chip-icon")}
      {label && <span className="chip-label">{label}</span>}
      {children}
      {onRemove && (
        <button
          type="button"
          className="chip-remove"
          aria-label={label ? `Remove ${label}` : "Remove"}
          onClick={onRemove}
        >
          <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
      {showRemove && !onRemove && (
        <span className="chip-remove-decor" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="10" height="10">
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      )}
    </span>
  );
});

Chip.displayName = "Chip";

export default Chip;
