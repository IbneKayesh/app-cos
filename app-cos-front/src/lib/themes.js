/**
 * Themes — one source of truth for the shell (`Layout.jsx`, which writes the
 * value to `data-theme` on <html>) and the Settings page (which offers the
 * choice). Each theme has a matching token block in `src/index.css`:
 * `:root` (light), `:root[data-theme="dark"]` and `:root[data-theme="mono"]`.
 */

/** Used when nothing valid is stored (and by the Settings "Defaults" reset). */
export const THEME_DEFAULT = "light";

/** Options offered in Settings > Appearance. */
export const THEME_OPTIONS = [
  { label: "Light", value: "light" },
  { label: "Dark — dims the whole shell", value: "dark" },
  { label: "Black & white — old-photo grayscale", value: "mono" },
];

/**
 * True for the grayscale "black & white" theme, where the palette is fixed and
 * user-picked colours are ignored (see `themeVars` in lib/colors.js).
 */
export const isMonoTheme = (theme) => theme === "mono";

/** The stored theme, or the default when it is not one we offer. */
export const resolveTheme = (theme) =>
  THEME_OPTIONS.some((option) => option.value === theme) ? theme : THEME_DEFAULT;
