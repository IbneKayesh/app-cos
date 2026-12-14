/**
 * Variants: primary, secondary, info, help, warning, danger, ghost, link.
 * Use `variant="link"` for text buttons, such as the table action buttons.
 * `loading` shows a spinner in place of the icon and disables the button.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  icon,
  loading = false,
  disabled = false,
  children,
  ...props
}) {
  const classes = ['btn', `btn-${variant}`, `btn-${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <span className="spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
