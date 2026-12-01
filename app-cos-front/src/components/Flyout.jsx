import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../lib/cx";
import { IconClose, IconInfo } from "../icons";

/** How long the exit animation runs before the panel is unmounted: the
 * `--motion-exit` duration used by `flyout-out-*` in App.css, plus a little
 * slack — same timing as the Modal. */
const EXIT_MS = 220;

/**
 * Flyout — slide-in panel (sidebar-style) anchored to any edge.
 *
 *   <Flyout
 *     open={open}
 *     onClose={() => setOpen(false)}
 *     position="right"        // left | right | top | bottom
 *     size="md"               // sm | md | xl | xxl | full
 *     icons={<IconEdit />}    // defaults to icons/index
 *     title="Purchase request"
 *     subtitle="PR-1002"
 *     footer={<Button label="Save" />}
 *   >
 *     ...any html/jsx/components...
 *   </Flyout>
 *
 * The close button always sits at the top-right of the panel. Esc closes it,
 * and a click on the dimmed area closes it unless `autoclose` is false.
 *
 * Opening and closing animate with the same timing as the Modal: a
 * `--motion-enter` settle-in slide and a `--motion-exit` slide back out (the
 * panel stays mounted for the exit, see `EXIT_MS`).
 */

/** Panel body region (scrolls when the content is taller than the panel). */
export const FlyoutBody = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("flyout-body", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

/** Optional sticky footer region. */
export const FlyoutFooter = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("flyout-footer", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

const POSITIONS = ["left", "right", "top", "bottom"];
const SIZES = ["sm", "md", "xl", "xxl", "full"];

const Flyout = ({
  open = false,
  onClose = null,
  position = "right",
  size = "md",
  icons = <IconInfo size={16} />,
  title = null,
  subtitle = null,
  closable = true,
  closeOnEscape = true,
  autoclose = true,
  footer = null,
  hidden = false,
  className = null,
  children,
}) => {
  const panelRef = useRef(null);
  const safePosition = POSITIONS.includes(position) ? position : "right";
  const safeSize = SIZES.includes(size) ? size : "md";
  // "closed" renders nothing; "leaving" keeps the panel mounted while it
  // slides back out, so closing is as smooth as opening.
  const [phase, setPhase] = useState(open ? "open" : "closed");

  // Opening (or reopening mid-exit) switches straight to "open"; closing starts
  // the exit phase (see the same pattern in components/Modal.jsx).
  if (open && phase !== "open") {
    setPhase("open");
  } else if (!open && phase === "open") {
    setPhase("leaving");
  }

  useEffect(() => {
    if (phase !== "leaving") return undefined;
    const timer = window.setTimeout(() => setPhase("closed"), EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "closed") return undefined;

    const handleKeyDown = (event) => {
      // Ignore keys once the panel is on its way out.
      if (!open) return;
      if (closeOnEscape && event.key === "Escape") {
        event.stopPropagation();
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    // Keep the page from scrolling under the panel, including while it slides.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the panel for keyboard users.
    const timer = open ? window.setTimeout(() => panelRef.current?.focus(), 0) : null;

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (timer) window.clearTimeout(timer);
    };
  }, [closeOnEscape, onClose, open, phase]);

  if (phase === "closed") return null;

  const leaving = phase === "leaving";

  const content = (
    <div
      className={cx(
        "flyout-mask",
        leaving && "is-leaving",
        hidden && "d-none",
      )}
      onClick={autoclose && !leaving ? onClose : undefined}
    >
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : "Panel"}
        tabIndex={-1}
        className={cx(
          "flyout",
          `flyout-${safePosition}`,
          `flyout-${safeSize}`,
          leaving && "is-leaving",
          className,
        )}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flyout-header">
          <div className="flyout-title-wrap">
            {icons && <span className="flyout-title-icon">{icons}</span>}
            <div>
              <div className="flyout-title">{title}</div>
              {subtitle && <p className="flyout-subtitle">{subtitle}</p>}
            </div>
          </div>
          {closable && (
            <button
              type="button"
              className="flyout-close"
              aria-label="Close"
              onClick={onClose}
            >
              <IconClose size={15} />
            </button>
          )}
        </div>

        <FlyoutBody>{children}</FlyoutBody>

        {footer && <FlyoutFooter>{footer}</FlyoutFooter>}
      </aside>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
};

export default Flyout;
