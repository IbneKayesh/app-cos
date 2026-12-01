import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../lib/cx";
import Avatar from "./Avatar";
import useNow from "../hooks/useNow";

/** How long the exit animation runs before the overlay unmounts — matches
 * `--motion-exit` (used by `modal-fade-out` / `modal-pop-out` in App.css). */
const EXIT_MS = 220;

const formatTime = (date) =>
  date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

const formatDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

/**
 * IdleGlass — the "dim" idle action (Settings > Session > When idle).
 *
 * Styled like a Windows 11 lock screen: a full-screen frosted wallpaper with a
 * large clock and an acrylic sign-in panel showing the signed-in account. It is
 * not a sign-out: a deliberate action — click, key press or touch — clears it
 * and restarts the idle window (mousemove and scroll are ignored). The clock
 * ticks via `hooks/useNow`.
 *
 *   <IdleGlass open={dimOpen} onDismiss={dismissDim} userName={displayName} />
 *
 * The overlay is portalled to <body> (like `Modal`), so the boxed layout's
 * centred shell can never trap it — it always covers the whole window,
 * including the sidebar and topbar.
 *
 * Opening and closing are animated: the wallpaper fades and the clock rises in
 * on enter, then both sink away on leave (same phase machine as `Modal`).
 *
 * Props: open, onDismiss (called when the overlay itself is clicked), userName
 * (the signed-in user, shown in the account panel), hint, hidden.
 */
const IdleGlass = ({
  open = false,
  onDismiss = null,
  userName = null,
  hint = "Click or press any key to continue",
  hidden = false,
}) => {
  const now = useNow();
  const rootRef = useRef(null);
  // "closed" renders nothing; "leaving" keeps the overlay mounted while it
  // animates out, so closing is as smooth as opening.
  const [phase, setPhase] = useState(open ? "open" : "closed");

  // React's recommended way to react to a changing prop: adjust state while
  // rendering so there is no extra commit (mirrors Modal).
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

  // Move focus onto the lock screen when it opens, so keyboard and screen
  // reader users land here rather than in the now-inert shell behind it.
  useEffect(() => {
    if (!open) return;
    rootRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (phase === "closed") return null;

  const leaving = phase === "leaving";

  const content = (
    <div
      ref={rootRef}
      className={cx("idle-glass", leaving && "is-leaving", hidden && "d-none")}
      onClick={leaving ? undefined : onDismiss ?? undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Screen locked"
      tabIndex={-1}
    >
      <div className="idle-glass-inner" role="status" aria-live="polite">
        <div className="idle-glass-clock">
          <span className="idle-glass-time">{formatTime(now)}</span>
          <span className="idle-glass-date">{formatDate(now)}</span>
        </div>

        <div className="idle-glass-account">
          <span className="idle-glass-avatar">
            <Avatar name={userName} size="lg" />
          </span>
          {userName && <span className="idle-glass-user">{userName}</span>}
          {hint && <span className="idle-glass-hint">{hint}</span>}
        </div>
      </div>
    </div>
  );

  // Portal to <body> so the overlay is never contained by the app shell (the
  // boxed layout's centred wrapper would otherwise limit it to the content
  // pane). Mirrors Modal.
  return typeof document !== "undefined"
    ? createPortal(content, document.body)
    : content;
};

export default IdleGlass;
