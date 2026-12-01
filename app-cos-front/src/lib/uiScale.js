/**
 * UI scale — renders the whole interface at 80–100% of its normal size
 * (Settings > Layout > "UI scale").
 *
 * The browser's own zoom does the work: CSS `zoom` on <html> scales every
 * length in the document by the same factor, so text, spacing, controls and
 * chrome all shrink together instead of each size being scaled by hand.
 */

export const UI_SCALE_MIN = 80;
export const UI_SCALE_MAX = 100;
export const UI_SCALE_DEFAULT = 100;

/** Whole-percent scale inside the supported range (unknown values = 100%). */
export const clampUiScale = (percent) => {
  const numeric = Number(percent);
  if (!Number.isFinite(numeric)) return UI_SCALE_DEFAULT;
  return Math.min(Math.max(Math.round(numeric), UI_SCALE_MIN), UI_SCALE_MAX);
};

/** Applies a scale to the document; safe to call on every settings change. */
export const applyUiScale = (percent = UI_SCALE_DEFAULT) => {
  if (typeof document === "undefined") return;
  document.documentElement.style.zoom = String(clampUiScale(percent) / 100);
};

/** Removes the zoom, leaving the document at its normal 100% size. */
export const clearUiScale = () => {
  if (typeof document === "undefined") return;
  document.documentElement.style.removeProperty("zoom");
};
