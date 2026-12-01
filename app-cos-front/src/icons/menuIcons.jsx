import {
  IconArrowLeft,
  IconBell,
  IconCalendar,
  IconCart,
  IconChart,
  IconCheck,
  IconChevronDown,
  IconChevronRight,
  IconChevronUp,
  IconClock,
  IconClose,
  IconDownload,
  IconEdit,
  IconExternal,
  IconEye,
  IconFolder,
  IconHome,
  IconInfo,
  IconLock,
  IconLogo,
  IconLogout,
  IconMenu,
  IconPlus,
  IconRefresh,
  IconSave,
  IconSearch,
  IconSettings,
  IconTrash,
  IconUser,
  IconUsers,
} from "./index";

/**
 * Maps the `MENUS_ICONS` value coming back from the Menus API onto an icon from
 * `icons/index.jsx`. Keys are normalised (lowercase, alphanumeric, no "Icon"
 * prefix), so "IconHome", "home" and "Home" all resolve to the same icon.
 */

/** "IconChevronDown" / "chevron-down" / " CHEVRON DOWN " -> "chevrondown". */
export const normalizeIconName = (name) =>
  String(name || "")
    .replace(/^icon[_-]?/i, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();

export const MENU_ICONS = {
  // Canonical names for every icon exported by icons/index.
  home: IconHome,
  search: IconSearch,
  plus: IconPlus,
  save: IconSave,
  refresh: IconRefresh,
  arrowleft: IconArrowLeft,
  close: IconClose,
  menu: IconMenu,
  user: IconUser,
  logout: IconLogout,
  trash: IconTrash,
  check: IconCheck,
  eye: IconEye,
  edit: IconEdit,
  chevrondown: IconChevronDown,
  chevronup: IconChevronUp,
  chevronright: IconChevronRight,
  info: IconInfo,
  lock: IconLock,
  download: IconDownload,
  clock: IconClock,
  folder: IconFolder,
  logo: IconLogo,

  // Common API / database aliases.
  dashboard: IconHome,
  main: IconHome,
  root: IconHome,
  group: IconFolder,
  module: IconFolder,
  parent: IconFolder,
  category: IconFolder,
  form: IconEdit,
  pencil: IconEdit,
  write: IconEdit,
  update: IconEdit,
  approve: IconCheck,
  approval: IconCheck,
  ok: IconCheck,
  tick: IconCheck,
  done: IconCheck,
  success: IconCheck,
  cancel: IconClose,
  x: IconClose,
  dismiss: IconClose,
  find: IconSearch,
  filter: IconSearch,
  query: IconSearch,
  add: IconPlus,
  new: IconPlus,
  create: IconPlus,
  submit: IconSave,
  reload: IconRefresh,
  sync: IconRefresh,
  reset: IconRefresh,
  delete: IconTrash,
  remove: IconTrash,
  view: IconEye,
  preview: IconEye,
  detail: IconEye,
  details: IconEye,
  report: IconEye,
  reports: IconEye,
  staff: IconUser,
  profile: IconUser,
  account: IconUser,
  employee: IconUser,
  person: IconUser,
  signout: IconLogout,
  exit: IconLogout,
  bell: IconBell,
  notification: IconBell,
  notifications: IconBell,
  inbox: IconBell,
  password: IconLock,
  security: IconLock,
  key: IconLock,
  permission: IconLock,
  export: IconDownload,
  csv: IconDownload,
  excel: IconDownload,
  recent: IconClock,
  history: IconClock,
  time: IconClock,
  help: IconInfo,
  about: IconInfo,
  notice: IconInfo,
  alert: IconInfo,
  back: IconArrowLeft,
  previous: IconArrowLeft,
  down: IconChevronDown,
  collapse: IconChevronDown,
  up: IconChevronUp,
  right: IconChevronRight,
  next: IconChevronRight,
  settings: IconSettings,
  config: IconSettings,
  list: IconMenu,
  table: IconMenu,
  brand: IconLogo,
  mrp: IconLogo,
};

/* ------------------------------------------------- PrimeIcons (pi pi-*) --
 * `MENUS_ICONS` comes back from the API as PrimeIcons classes such as
 * "pi pi-shopping-cart" / "pi pi-chart-line". Only the icon name matters here.
 * ------------------------------------------------------------------------ */

/** "pi pi-shopping-cart" / "pi-shopping-cart" / "shopping-cart" -> "shopping-cart". */
export const primeIconName = (name) => {
  const value = String(name || "").trim();
  if (!value) return null;

  const tokens = value
    .split(/\s+/)
    .filter((token) => token && token !== "pi" && token !== "pi-fw");
  const last = tokens[tokens.length - 1];
  if (!last) return null;
  return last.replace(/^pi-/, "").replace(/^pi:/, "");
};

export const PRIME_ICONS = {
  home: IconHome,
  "shopping-cart": IconCart,
  cart: IconCart,
  dollar: IconCart,
  "users": IconUsers,
  user: IconUser,
  "user-edit": IconUser,
  calendar: IconCalendar,
  "calendar-plus": IconCalendar,
  clock: IconClock,
  "chart-line": IconChart,
  "chart-bar": IconChart,
  "chart-pie": IconChart,
  "chart": IconChart,
  "window-maximize": IconExternal,
  "external-link": IconExternal,
  "link": IconExternal,
  search: IconSearch,
  filter: IconSearch,
  plus: IconPlus,
  "plus-circle": IconPlus,
  check: IconCheck,
  "check-circle": IconCheck,
  "check-square": IconCheck,
  times: IconClose,
  "times-circle": IconClose,
  pencil: IconEdit,
  edit: IconEdit,
  "file-edit": IconEdit,
  trash: IconTrash,
  "trash-alt": IconTrash,
  save: IconSave,
  "file": IconSave,
  "file-text": IconSave,
  refresh: IconRefresh,
  sync: IconRefresh,
  download: IconDownload,
  upload: IconDownload,
  "file-import": IconDownload,
  "file-export": IconDownload,
  info: IconInfo,
  "info-circle": IconInfo,
  "question-circle": IconInfo,
  lock: IconLock,
  key: IconLock,
  "sign-out": IconLogout,
  "sign-in": IconLogout,
  folder: IconFolder,
  "folder-open": IconFolder,
  eye: IconEye,
  list: IconMenu,
  "list-ul": IconMenu,
  bars: IconMenu,
  table: IconMenu,
  bell: IconBell,
  "bell-o": IconBell,
  inbox: IconBell,
  cog: IconSettings,
  cogs: IconSettings,
  sliders: IconSettings,
  wrench: IconSettings,
  "ellipsis-h": IconMenu,
};

/**
 * Resolves a `MENUS_ICONS` value to a rendered icon element, or null when the
 * name is unknown (an unrecognised value simply shows no glyph).
 *
 *   getMenuIcon("pi pi-shopping-cart", 15)  ->  <IconCart size={15} />
 *   getMenuIcon("dashboard", 16)           ->  <IconHome size={16} />
 */
export const getMenuIcon = (name, size = 15) => {
  if (!name) return null;

  const prime = primeIconName(name);
  const Component =
    (prime && PRIME_ICONS[prime]) || MENU_ICONS[normalizeIconName(name)] || null;

  return Component ? <Component size={size} /> : null;
};
