import { forwardRef, isValidElement, cloneElement } from "react";
import cx from "../lib/cx";

/**
 * Canonical variant names. Every variant-aware component
 * (Button, Badge, Chip, ToastBox, Confirm) resolves to this set so the same
 * word always means the same colour.
 *
 *   primary | default -> blue
 *   danger  | error   -> red
 *   warning | warn    -> amber
 *   success           -> green
 *   info              -> cyan
 *   help              -> purple
 *   neutral | secondary -> slate
 *   ghost             -> transparent
 */
export const VARIANTS = [
  "primary",
  "default",
  "danger",
  "warning",
  "success",
  "info",
  "help",
  "neutral",
  "ghost",
];

const ALIASES = {
  error: "danger",
  warn: "warning",
  secondary: "neutral",
  default: "primary",
  plain: "neutral",
};

/** Normalises a variant/severity string to a canonical variant name. */
export const resolveVariant = (variant, severity) => {
  const raw = String(variant ?? severity ?? "primary").toLowerCase();
  const resolved = ALIASES[raw] || raw;
  return VARIANTS.includes(resolved) ? resolved : "primary";
};

const notEmpty = (value) => value !== null && value !== undefined && value !== "";

const renderIcon = (icon, className) => {
  if (!icon) return null;
  if (isValidElement(icon)) {
    return cloneElement(icon, { className: cx(icon.props.className, className) });
  }
  if (typeof icon === "function" || (typeof icon === "object" && icon.$$typeof)) {
    const IconComponent = icon;
    return <IconComponent className={className} />;
  }
  return <i className={cx(icon, className)} aria-hidden="true" />;
};

const Spinner = ({ className }) => (
  <svg
    className={cx("btn-spinner", className)}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth="3"
      strokeOpacity="0.25"
    />
    <path
      d="M21 12a9 9 0 0 0-9-9"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Button — primary action element.
 *
 *   <Button label="Save" variant="success" icon={<IconSave />} loading={saving} />
 *
 * `hidden` takes the button off the screen without unmounting it: the element
 * stays where it is and the `d-none` utility hides it. It is not
 * `disabled` — a hidden button is still disabled or not as it was.
 *
 * Props: label, icon, iconPos (left|right|top|bottom), variant, size (sm|md|lg),
 * outlined, rounded, text, fullWidth, loading, badge, disabled, hidden.
 */
const Button = forwardRef(function Button(
  {
    label = null,
    icon = null,
    iconPos = "left",
    severity = null,
    variant = null,
    size = "md",
    outlined = false,
    rounded = false,
    text = false,
    fullWidth = false,
    loading = false,
    loadingIcon = null,
    badge = null,
    disabled = false,
    hidden = false,
    type = "button",
    className = null,
    children,
    ...rest
  },
  ref,
) {
  const resolved = resolveVariant(variant, severity);
  const isDisabled = disabled || loading;
  const isIconOnly = Boolean((icon || loading) && !label && !children);

  const rootClassName = cx(
    "btn",
    `btn-${resolved}`,
    size && size !== "md" && `btn-${size}`,
    outlined && "btn-outlined",
    text && "btn-text",
    rounded && "btn-rounded",
    fullWidth && "btn-block",
    isIconOnly && "btn-icon-only",
    (iconPos === "top" || iconPos === "bottom") && label && "btn-vertical",
    loading && "is-loading",
    isDisabled && "is-disabled",
    className,
    hidden && "d-none",
  );

  const iconClassName = cx(
    "btn-icon",
    label && `btn-icon-${iconPos}`,
    loading && "btn-icon-loading",
  );

  let iconElement = null;
  if (loading) {
    iconElement = notEmpty(loadingIcon) ? (
      renderIcon(loadingIcon, iconClassName)
    ) : (
      <Spinner className={iconClassName} />
    );
  } else if (notEmpty(icon)) {
    iconElement = renderIcon(icon, iconClassName);
  }

  return (
    <button
      ref={ref}
      type={type}
      className={rootClassName}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-label={!label && rest["aria-label"] ? rest["aria-label"] : undefined}
      {...rest}
    >
      {iconPos !== "right" && iconPos !== "bottom" && iconElement}
      {label && <span className="btn-label">{label}</span>}
      {children}
      {(iconPos === "right" || iconPos === "bottom") && iconElement}
      {badge !== null && badge !== "" && (
        <span className="btn-badge">{badge}</span>
      )}
    </button>
  );
});

Button.displayName = "Button";

export default Button;
