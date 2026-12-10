/**
 * Centered dialog. Pass `onSubmit` to wrap the body and footer in a <form>.
 */
export default function Modal({
  title,
  onClose,
  onSubmit,
  children,
  footer,
  size,
  label,
}) {
  const panelClasses = ['modal', size ? `modal-${size}` : ''].filter(Boolean).join(' ');

  const content = (
    <>
      <div className="modal-body">{children}</div>
      {footer && <footer className="modal-foot">{footer}</footer>}
    </>
  );

  return (
    <div className="modal-overlay" role="presentation" onMouseDown={onClose}>
      <div
        className={panelClasses}
        role="dialog"
        aria-modal="true"
        aria-label={label || title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        {onSubmit ? <form onSubmit={onSubmit}>{content}</form> : content}
      </div>
    </div>
  );
}
