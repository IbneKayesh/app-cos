export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  icon,
  children,
  ...props
}) {
  const classes = ['btn', `btn-${variant}`, `btn-${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...props}>
      {icon}
      {children}
    </button>
  );
}
