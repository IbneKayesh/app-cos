import { Children, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../lib/cx";
import { IconClose, IconInfo } from "../icons";

/** How long the exit animation runs before the dialog is unmounted: the
 * `--motion-exit` duration used by `modal-fade-out` / `modal-pop-out` in
 * App.css, plus a little slack. */
const EXIT_MS = 220;

/**
 * Modal — accessible dialog overlay with PageCard-style composition.
 *
 *   <Modal
 *     open={open}
 *     onClose={() => setOpen(false)}
 *     size="md"                 // sm | md | lg | xl | full
 *     icons={<IconInfo />}
 *     title="Edit item"
 *     subtitle="Step 2 of 3"
 *     variants={null}           // null | danger | warning | success | info
 *     autoclose={false}         // click outside closes only when true
 *   >
 *     <ModalBody>...any html/jsx/components...</ModalBody>
 *     <ModalFooter
 *       left={<>...</>}
 *       right={<><Button label="Save" /></>}
 *     />
 *   </Modal>
 */
export const ModalBody = ({ children, hidden = false, className = null, ...rest }) => (
  <div className={cx("modal-body", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

/** Left-hand footer region (secondary actions). */
export const ModalFooterLeft = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("modal-footer-left", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

/** Right-hand footer region (primary actions). */
export const ModalFooterRight = ({
  children,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("modal-footer-right", className, hidden && "d-none")} {...rest}>
    {children}
  </div>
);

export const ModalFooter = ({
  left = null,
  right = null,
  children = null,
  hidden = false,
  className = null,
  ...rest
}) => (
  <div className={cx("modal-footer", className, hidden && "d-none")} {...rest}>
    <ModalFooterLeft>{left}</ModalFooterLeft>
    {children}
    <ModalFooterRight>{right}</ModalFooterRight>
  </div>
);

const SIZE_CLASS = {
  sm: "modal-sm",
  md: "",
  lg: "modal-lg",
  xl: "modal-xl",
  full: "modal-full",
};

const Modal = ({
  open = false,

  // Backwards compatible aliases.
  visible = undefined,
  onClose = null,
  onHide = null,

  icons = <IconInfo size={16} />,
  title = null,
  header = null,
  subtitle = null,

  variants = null,
  variant = null,

  size = "md",

  closable = true,
  closeOnEscape = true,
  autoclose = false,

  // `hidden` takes an open dialog off the screen without unmounting it — the
  // mask, its focus and its scroll lock all stay where they are.
  hidden = false,

  className = null,
  children,
}) => {
  const dialogRef = useRef(null);

  /*
   * Keep the latest close callback without making effects depend on its
   * identity. Parent components are allowed to recreate callbacks on render.
   */
  const closeRef = useRef(null);

  const isOpen =
    visible === undefined ? open : Boolean(visible);

  // "closed" renders nothing; "leaving" keeps the dialog mounted while it
  // animates out, so closing is as smooth as opening.
  const [phase, setPhase] = useState(
    isOpen ? "open" : "closed",
  );

  const close = onClose || onHide;

  /*
   * Keep the ref pointing at the latest callback without writing it during
   * render (which React forbids). The listener effect below reads
   * `closeRef.current` at event time, so it never needs to depend on this
   * callback's identity — that is what stops a parent re-render (e.g. typing
   * into a controlled input) from restarting the effect and stealing focus.
   */
  useEffect(() => {
    closeRef.current = close;
  });

  const heading = title ?? header;
  const variantName = variants ?? variant ?? null;

  // Outside-click only closes when `autoclose` is set (default false).
  const maskCloses = Boolean(autoclose);

  /*
   * Opening (or reopening mid-exit) switches straight to "open"; closing
   * starts the exit phase.
   *
   * Adjusting state while rendering is React's recommended way to react
   * to a changing prop, and avoids an extra commit.
   */
  if (isOpen && phase !== "open") {
    setPhase("open");
  } else if (!isOpen && phase === "open") {
    setPhase("leaving");
  }

  /*
   * Finish the exit animation before unmounting the modal.
   */
  useEffect(() => {
    if (phase !== "leaving") return undefined;

    const timer = window.setTimeout(() => {
      setPhase("closed");
    }, EXIT_MS);

    return () => window.clearTimeout(timer);
  }, [phase]);

  /*
   * Escape key + body scroll locking.
   *
   * IMPORTANT:
   * Do not depend on `close` here.
   *
   * Parent callbacks such as:
   *
   *   const handleHideModal = () => { ... }
   *
   * may get a new function identity every render. If `close` were included
   * in this effect, typing into a controlled input could restart the effect
   * and steal focus from that input.
   */
  useEffect(() => {
    if (phase === "closed") return undefined;

    const handleKeyDown = (event) => {
      // Ignore keys once the dialog is on its way out.
      if (!isOpen) return;

      if (closeOnEscape && event.key === "Escape") {
        event.stopPropagation();
        closeRef.current?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    // Keep the page from scrolling under the dialog, including while it fades.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeOnEscape, isOpen, phase]);

  /*
   * Move focus into the dialog when it actually opens.
   *
   * This is intentionally separate from the effect above.
   *
   * Changing `onClose` in the parent must NOT cause this effect to run.
   */
  useEffect(() => {
    if (!isOpen || phase !== "open") return undefined;

    const timer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isOpen, phase]);

  if (phase === "closed") return null;

  const leaving = phase === "leaving";

  // Accept either structured ModalBody/ModalFooter children or raw content.
  const structured = Children.toArray(children).some(
    (child) =>
      child?.type === ModalBody ||
      child?.type === ModalFooter ||
      child?.type === ModalFooterLeft ||
      child?.type === ModalFooterRight,
  );

  const content = (
    <div
      className={cx(
        "modal-mask",
        leaving && "is-leaving",
        hidden && "d-none",
      )}
      onClick={
        maskCloses && !leaving
          ? () => closeRef.current?.()
          : undefined
      }
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={
          typeof heading === "string"
            ? heading
            : "Dialog"
        }
        tabIndex={-1}
        className={cx(
          "modal",
          SIZE_CLASS[size] || "",
          variantName &&
            `modal-variant-${variantName}`,
          leaving && "is-leaving",
          className,
        )}
        onClick={(event) => event.stopPropagation()}
      >
        {(heading || closable) && (
          <div className="modal-header">
            <div className="modal-title-wrap">
              {icons && (
                <span className="modal-title-icon">
                  {icons}
                </span>
              )}

              <div>
                <div className="modal-title">
                  {heading}
                </div>

                {subtitle && (
                  <p className="modal-subtitle">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            {closable && (
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={() => closeRef.current?.()}
              >
                <IconClose size={14} />
              </button>
            )}
          </div>
        )}

        {structured ? (
          children
        ) : (
          <ModalBody>{children}</ModalBody>
        )}
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
};

export default Modal;