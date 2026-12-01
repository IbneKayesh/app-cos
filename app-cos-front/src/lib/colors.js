/**
 * Colour helpers — turn one user-picked hex colour into the full set of accent
 * tokens the stylesheet expects, so a custom accent stays coherent (hover,
 * active, light tint, focus glow and readable text on top).
 *
 * Done in JS rather than CSS `color-mix()` so it degrades to nothing instead
 * of an invalid custom property on older browsers.
 */

import { isMonoTheme } from "./themes";

const clamp = (value) => Math.min(255, Math.max(0, Math.round(value)));

/** "#abc" / "abcdef" / "#AABBCC" -> { r, g, b }, or null when unparsable. */
export const parseHex = (hex) => {
  const value = String(hex || "")
    .trim()
    .replace(/^#/, "");

  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return null;

  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;

  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
};

const toHex = ({ r, g, b }) =>
  `#${[r, g, b].map((channel) => clamp(channel).toString(16).padStart(2, "0")).join("")}`;

/** Canonical `#rrggbb` for any accepted hex, or null when unparsable. */
export const normalizeHex = (hex) => {
  const colour = parseHex(hex);
  return colour ? toHex(colour) : null;
};

/** Mixes towards white (`amount > 0`) or black (`amount < 0`), -1..1. */
export const shade = (hex, amount) => {
  const colour = parseHex(hex);
  if (!colour || !amount) return colour ? toHex(colour) : null;

  const target = amount < 0 ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
  const weight = Math.min(Math.abs(amount), 1);

  return toHex({
    r: colour.r + (target.r - colour.r) * weight,
    g: colour.g + (target.g - colour.g) * weight,
    b: colour.b + (target.b - colour.b) * weight,
  });
};

/** `rgba()` string for a hex colour. */
export const rgba = (hex, alpha = 1) => {
  const colour = parseHex(hex);
  if (!colour) return null;
  return `rgba(${colour.r}, ${colour.g}, ${colour.b}, ${alpha})`;
};

/** Perceived brightness (0 = black, 1 = white). */
const brightness = ({ r, g, b }) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

/**
 * Sidebar background used when the user leaves the colour on "theme default"
 * (Settings > Appearance). Keep in sync with `--bg-sidebar` in src/index.css
 * for the light and mono values and the dark-theme block for the dark one.
 */
export const SIDEBAR_DEFAULTS = {
  light: "#e9edf3",
  dark: "#162133",
  mono: "#dcdcdc",
};

/**
 * Resolves the sidebar colour for a theme ("" = follow the theme). The
 * grayscale theme is fixed, so its default always wins.
 */
export const resolveSidebarColor = (hex, theme) => {
  if (isMonoTheme(theme)) return SIDEBAR_DEFAULTS.mono;
  return normalizeHex(hex) || SIDEBAR_DEFAULTS[theme === "dark" ? "dark" : "light"];
};

/**
 * CSS custom properties that re-theme the app from a single accent colour.
 * Returns null when the colour can't be parsed (caller then keeps the defaults).
 *
 * `dark` swaps the light tint for a dark one so active rows stay readable in
 * the dark theme.
 */
export const accentVars = (hex, { dark = false } = {}) => {
  const colour = parseHex(hex);
  if (!colour) return null;

  return {
    "--primary": toHex(colour),
    "--primary-hover": dark ? shade(hex, 0.18) : shade(hex, -0.16),
    "--primary-active": dark ? shade(hex, 0.3) : shade(hex, -0.3),
    "--primary-light": dark ? shade(hex, -0.72) : shade(hex, 0.9),
    // Dark text on light accents, white on dark ones.
    "--primary-contrast": !dark && brightness(colour) > 0.62 ? "#1f2937" : "#ffffff",
    "--primary-glow": rgba(hex, 0.35),
  };
};

/**
 * Every CSS custom property the shell re-themes, from the Settings colours.
 * Invalid/missing values are skipped, so the stylesheet defaults win.
 *
 * `boxedWidth` is a number of pixels (the boxed layout's max width).
 */
export const themeVars = ({
  theme = "light",
  accent_color: accent,
  sidebar_color: sidebar,
  boxed_from: boxedFrom,
  boxed_to: boxedTo,
  boxed_width: boxedWidth,
} = {}) => {
  // The black & white theme owns every colour, so user picks are ignored and
  // the grayscale palette in index.css always wins.
  if (isMonoTheme(theme)) return {};

  const dark = theme === "dark";
  const vars = { ...(accentVars(accent, { dark }) || {}) };

  // No sidebar colour set means "follow the theme", so the stylesheet keeps
  // ownership of the value (light or dark token).
  const sidebarHex = normalizeHex(sidebar);
  if (sidebarHex) {
    // A dark sidebar needs light text (and vice-versa), so the whole sidebar
    // ramp is derived from the picked colour instead of the global tokens.
    const onDark = brightness(parseHex(sidebarHex)) < 0.55;

    vars["--bg-sidebar"] = sidebarHex;
    vars["--bg-sidebar-hover"] = shade(sidebarHex, onDark ? 0.12 : -0.07);
    vars["--sidebar-border"] = shade(sidebarHex, onDark ? 0.24 : -0.12);
    vars["--sidebar-surface"] = shade(sidebarHex, onDark ? 0.1 : 0.7);
    vars["--sidebar-text"] = onDark ? "#ffffff" : "#1f2937";
    vars["--sidebar-text-muted"] = onDark ? "#cbd5e1" : "#6b7280";
  }

  const from = normalizeHex(boxedFrom);
  const to = normalizeHex(boxedTo);
  if (from) vars["--boxed-from"] = from;
  if (to) vars["--boxed-to"] = to;

  const width = Number(boxedWidth);
  if (Number.isFinite(width) && width > 0) vars["--boxed-width"] = `${Math.trunc(width)}px`;

  return vars;
};
