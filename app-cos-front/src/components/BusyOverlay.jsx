import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../lib/cx";

/** How long the exit animation runs before the overlay is unmounted: the
 * `--motion-exit` duration used by `busy-fade-out` / `busy-rise-out` in
 * App.css, plus a little slack. */
const EXIT_MS = 220;

/**
 * BusyOverlay — full-screen "working" veil with a spinner, for as long as an
 * action is in flight.
 *
 *   <BusyOverlay open={saving} />
 *   <BusyOverlay open={posting} message="Posting purchase order" detail="PO-2204" />
 *
 * The app-wide one is driven by `useUI().isBusy` (see AppUIContext), but the
 * component is standalone: use it for a local action instead of blocking the
 * whole screen through the context.
 *
 * Rendered in a portal on <body> so transformed or scrolling ancestors cannot
 * trap it, and `open={false}` keeps it mounted just long enough to fade out
 * (--motion-exit, the same timing as the modal, flyout and toasts).
 *
 * Props: open, message, detail, showDots, hidden, className.
 */
const BusyOverlay = ({
  open = false,
  message = "Processing",
  detail = null,
  showDots = true,
  hidden = false,
  className = null,
}) => {
  // "closed" renders nothing; "leaving" keeps the overlay mounted while it
  // animates out, so a finished action does not pop off the screen.
  const [phase, setPhase] = useState(open ? "open" : "closed");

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

  if (phase === "closed") return null;

  const leaving = phase === "leaving";

  const content = (
    <div
      className={cx(
        "busy-overlay",
        leaving && "is-leaving",
        className,
        hidden && "d-none",
      )}
      role="alert"
      aria-live="polite"
      aria-busy="true"
    >
      <div className={cx("busy-box", leaving && "is-leaving")}>
        <span className="busy-spinner" aria-hidden="true" />
        <p className="busy-text">
          {message}
          {showDots && (
            <span className="busy-dots" aria-hidden="true">
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </span>
          )}
        </p>
        {detail && <p className="text-muted">{detail}</p>}
      </div>
    </div>
  );

  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
};

export default BusyOverlay;
