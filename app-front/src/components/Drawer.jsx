import { useRef } from 'react';
import useDialog from '@/lib/useDialog.js';

/** Width in pixels for each named size. */
const SIZES = { sm: 320, md: 420, lg: 560 };

/**
 * Panel that slides in from the left or the right.
 *
 *   <Drawer open={open} onClose={close} side="right" size="md" title="Member">
 *     ...
 *   </Drawer>
 *
 * side: 'left' or 'right' (default 'right').
 * size: 'sm', 'md', 'lg' or a number of pixels.
 * The panel never grows wider than the screen.
 */
export default function Drawer({
  open = false,
  onClose,
  side = 'right',
  size = 'md',
  title,
  children,
  footer,
  label,
}) {
  const panelRef = useRef(null);
  useDialog(panelRef, { open, onClose });

  if (!open) return null;

  const width = typeof size === 'number' ? size : SIZES[size] ?? SIZES.md;

  return (
    <div className="drawer-overlay" role="presentation" onMouseDown={onClose}>
      <aside
        ref={panelRef}
        className={`drawer drawer-${side === 'left' ? 'left' : 'right'}`}
        style={{ width: `min(${width}px, 100vw)` }}
        role="dialog"
        aria-modal="true"
        aria-label={label || title}
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="drawer-head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        <div className="drawer-body">{children}</div>

        {footer && <footer className="drawer-foot">{footer}</footer>}
      </aside>
    </div>
  );
}
