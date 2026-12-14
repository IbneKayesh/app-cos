import { useRef } from 'react';
import useDialog from '@/lib/useDialog.js';

/**
 * Centered dialog. Pass `onSubmit` to wrap the body and footer in a <form>.
 * Escape and a click on the backdrop call `onClose`.
 *
 * size: 'sm', 'md', 'lg', 'xl' or 'xxl' (default 'md').
 * Pass `closable={false}` to hide the top right close button.
 * `icon` shows a node before the title. Extra classes go on the panel.
 */
export default function Modal({
  title,
  onClose,
  onSubmit,
  children,
  footer,
  size = 'md',
  closable = true,
  icon,
  className = '',
  label,
}) {
  const panelRef = useRef(null);
  const panelClasses = `modal modal-${size} ${className}`.trim();

  useDialog(panelRef, { onClose });

  const content = (
    <>
      <div className="modal-body">{children}</div>
      {footer && <footer className="modal-foot">{footer}</footer>}
    </>
  );

  return (
    <div className="modal-overlay" role="presentation" onMouseDown={onClose}>
      <div
        ref={panelRef}
        className={panelClasses}
        role="dialog"
        aria-modal="true"
        aria-label={label || title}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h3>
            {icon}
            {title}
          </h3>
          {closable && (
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              ×
            </button>
          )}
        </header>

        {onSubmit ? <form onSubmit={onSubmit}>{content}</form> : content}
      </div>
    </div>
  );
}
