import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";

/** Any of these counts as user activity and restarts the idle timer. */
const ACTIVITY_EVENTS = [
  "mousedown",
  "mousemove",
  "keydown",
  "scroll",
  "touchstart",
  "click",
];

/**
 * Deliberate actions that clear the dim overlay. Mousemove and scroll are
 * intentionally absent, so the glass screen only goes away when the user
 * actually reaches for the app (click, key or touch) rather than nudging the
 * mouse as they walk past.
 */
const DISMISS_EVENTS = new Set(["mousedown", "click", "keydown", "touchstart"]);

/** Length of the warning popup that precedes the sign-out (fixed, not a setting). */
export const IDLE_WARNING_SECONDS = 60;

/** Idle window the Settings slider offers (kept in one place for the hook too). */
export const IDLE_MIN_MINUTES = 2;
export const IDLE_MAX_MINUTES = 15;

/** Idle action the Settings page offers (kept in one place for the hook too). */
export const IDLE_ACTION_SIGNOUT = "signout";
export const IDLE_ACTION_DIM = "dim";

/**
 * useIdleLogout — reacts to a period without activity.
 *
 *   useIdleLogout({ enabled, minutes, action });
 *
 * Two actions:
 *   - `"signout"` (default): after `minutes` of silence the warning popup opens,
 *     counts down for `warningSeconds` (one minute) and then signs out. Activity
 *     listening pauses while the popup is up, so only the user dismisses it —
 *     which cancels the sign-out and starts the idle window over.
 *   - `"dim"`: after `minutes` of silence the screen dims and shows a glass
 *     clock (`dimOpen`). A deliberate action (click, key or touch) clears it
 *     and restarts the idle window; mousemove and scroll are ignored while it
 *     is up, so the session is never ended by accident.
 *
 * `minutes` is clamped to IDLE_MIN_MINUTES..IDLE_MAX_MINUTES, so a stale stored
 * value cannot stretch the idle window.
 *
 * Returns `{ warningOpen, dimOpen, secondsLeft, staySignedIn, signOutNow,
 * dismissDim }` so the shell can render the right overlay.
 */
const useIdleLogout = ({
  enabled = true,
  minutes = 5,
  warningSeconds = IDLE_WARNING_SECONDS,
  action = IDLE_ACTION_SIGNOUT,
} = {}) => {
  const { isAuthenticated, logout } = useApp();
  const { showToast } = useUI();
  const navigate = useNavigate();
  const idleTimerRef = useRef(null);
  // Remaining seconds live in a ref so the ticking interval never restarts.
  const secondsRef = useRef(warningSeconds);
  const [warningOpen, setWarningOpen] = useState(false);
  const [dimOpen, setDimOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(warningSeconds);

  const isDim = action === IDLE_ACTION_DIM;
  // Mirrors `dimOpen` so the activity listener can read it without re-binding
  // every time the overlay opens or closes.
  const dimRef = useRef(false);

  useEffect(() => {
    dimRef.current = dimOpen;
  }, [dimOpen]);

  const clearIdle = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const signOut = useCallback(
    (message) => {
      clearIdle();
      setWarningOpen(false);
      logout();
      showToast(message, { type: "warning" });
      navigate("/login", { replace: true });
    },
    [clearIdle, logout, navigate, showToast],
  );

  // Silence -> either the sign-out warning or the dim overlay. The sign-out
  // warning pauses activity listening (only the user dismisses it); the dim
  // overlay is cleared by a deliberate action (see DISMISS_EVENTS).
  useEffect(() => {
    if (!enabled || !isAuthenticated || warningOpen) return undefined;

    const requested = Number(minutes);
    const safeMinutes = Math.min(
      Math.max(Number.isFinite(requested) ? requested : IDLE_MIN_MINUTES, IDLE_MIN_MINUTES),
      IDLE_MAX_MINUTES,
    );
    const timeout = safeMinutes * 60 * 1000;

    const trigger = () => {
      if (isDim) {
        setDimOpen(true);
        return;
      }
      const start = Math.max(1, Math.round(Number(warningSeconds) || IDLE_WARNING_SECONDS));
      secondsRef.current = start;
      setSecondsLeft(start);
      setWarningOpen(true);
    };

    const restart = () => {
      clearIdle();
      idleTimerRef.current = setTimeout(trigger, timeout);
    };

    const onActivity = (event) => {
      if (dimRef.current) {
        // While the glass screen is up, ignore incidental movement — only a
        // deliberate action dismisses it (and restarts the idle window).
        if (!DISMISS_EVENTS.has(event.type)) return;
        setDimOpen(false);
      }
      restart();
    };

    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, onActivity, { passive: true }),
    );
    // While the dim overlay is up there is nothing to count towards, so the
    // timer only resumes once activity clears it.
    if (!dimRef.current) restart();

    return () => {
      clearIdle();
      ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, onActivity));
    };
  }, [clearIdle, enabled, isAuthenticated, isDim, minutes, warningOpen, warningSeconds]);

  // One tick a second while the warning is up; zero ends the session.
  useEffect(() => {
    if (!warningOpen) return undefined;

    const interval = setInterval(() => {
      secondsRef.current -= 1;

      if (secondsRef.current <= 0) {
        clearInterval(interval);
        signOut("Signed out after being idle");
        return;
      }

      setSecondsLeft(secondsRef.current);
    }, 1000);

    return () => clearInterval(interval);
  }, [signOut, warningOpen]);

  /** Closing the popup cancels the sign-out (idle countdown starts over). */
  const staySignedIn = useCallback(() => setWarningOpen(false), []);

  /** Sign out immediately, without waiting for the countdown. */
  const signOutNow = useCallback(() => signOut("Signed out"), [signOut]);

  /** Clear the dim overlay (also happens on any activity). */
  const dismissDim = useCallback(() => setDimOpen(false), []);

  return {
    warningOpen,
    dimOpen: isDim && dimOpen,
    secondsLeft,
    staySignedIn,
    signOutNow,
    dismissDim,
  };
};

export default useIdleLogout;
