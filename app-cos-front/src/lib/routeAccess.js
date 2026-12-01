/**
 * Route access rules.
 *
 * A URL typed into the address bar (or opened from a bookmark, history or an
 * old link) is only allowed when it matches a menu the Menus API returned at
 * login, plus the exception list below. The sidebar cannot trip this because it
 * only renders those menus in the first place — this exists to stop URL
 * tampering.
 *
 * This is navigation hygiene, not security: the API still has to authorise
 * every request it receives.
 */

/**
 * Paths that stay open no matter what the menus say. Maintained by hand — add
 * a line here to exempt a new page. A trailing `*` matches the path and
 * everything under it ("/scm*" also allows "/scm/local-po").
 */
export const EXCEPTION_PATHS = [
  "/", // home / landing page
  "/login", // login page (lives outside the app shell)
  "/components", // example pages (design-system showcase)
  "/settings", // opened from the topbar user card
  "/notifications", // opened from the topbar bell
  "/change-password", // opened from the topbar user card
];

/** "/scm/local-po/?tab=2#lines" -> "/scm/local-po" (query, hash and trailing / off). */
export const normalisePath = (value) => {
  const path = String(value ?? "/")
    .split("#")[0]
    .split("?")[0]
    .trim();
  const absolute = path.startsWith("/") ? path : `/${path}`;
  return absolute.length > 1 ? absolute.replace(/\/+$/, "") : "/";
};

/** True when `pattern` is `path` itself, or a parent of it. */
const matches = (pattern, path) => {
  if (pattern.endsWith("*")) {
    const prefix = normalisePath(pattern.slice(0, -1));
    return prefix === "/" ? true : path === prefix || path.startsWith(`${prefix}/`);
  }
  return path === pattern || (pattern !== "/" && path.startsWith(`${pattern}/`));
};

/**
 * True when `pathname` may be opened: it is on the exception list, or it is (or
 * sits under) one of `menuLinks` — the links from the login response.
 */
export const isRouteAllowed = (pathname, menuLinks = []) => {
  const path = normalisePath(pathname);
  const allowed = [
    ...EXCEPTION_PATHS,
    ...menuLinks.map(normalisePath).filter((link) => link !== "/"),
  ];

  return allowed.some((pattern) => matches(pattern, path));
};

export default isRouteAllowed;
