/**
 * Global Caps Lock tracker.
 *
 * Browsers only expose Caps Lock through `KeyboardEvent.getModifierState`,
 * never from a `focus` event, so we listen on `window` once and remember the
 * latest state. Any password field can then read it immediately when it is
 * focused, instead of waiting for its own first keystroke.
 *
 * Deliberately module-level (not per-component): many inputs share one pair of
 * listeners, and the state survives focus changes within the page.
 */

let capsLockOn = false;
let attached = false;
const listeners = new Set();

const emit = () => {
  for (const listener of listeners) listener();
};

/** Reads Caps Lock from a keyboard event and publishes any change. */
const sync = (event) => {
  if (typeof event?.getModifierState !== "function") return;

  const next = event.getModifierState("CapsLock");
  if (next === capsLockOn) return;

  capsLockOn = next;
  emit();
};

const attach = () => {
  if (attached || typeof window === "undefined") return;
  attached = true;

  // Capture phase: catches the event even if a control stops propagation.
  window.addEventListener("keydown", sync, true);
  window.addEventListener("keyup", sync, true);
};

/** Current Caps Lock state (last observed; `false` until the first key event). */
export const getCapsLock = () => capsLockOn;

/** Subscribe to Caps Lock changes; returns an unsubscribe function. */
export const subscribeCapsLock = (listener) => {
  attach();
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/** Snapshot for server rendering (no window). */
export const getCapsLockServerSnapshot = () => false;

// Attach as early as possible so a Caps Lock toggle anywhere on the page is
// observed, even before the first input subscribes.
attach();
