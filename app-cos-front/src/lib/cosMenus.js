/**
 * COS navigation.
 *
 * The sidebar expects flat menu rows in the legacy `MENUS_*` shape; this module
 * keeps the COS route list in one place and filters it by the permission keys
 * returned at login. Navigation is configuration, not business data — every
 * page still asks the API for its records.
 */
const MENUS = [
  {
    group: "Overview",
    section: "Dashboard",
    label: "Dashboard",
    link: "/",
    icon: "home",
  },
  {
    group: "Membership",
    section: "Members",
    label: "Member Register",
    link: "/members",
    icon: "users",
    permission: "members:view",
  },
  {
    group: "Operations",
    section: "Accounts",
    label: "Member Accounts",
    link: "/accounts",
    icon: "folder",
    permission: "accounts:view",
  },
  {
    group: "Operations",
    section: "Products",
    label: "Products & Rules",
    link: "/products",
    icon: "folder",
    permission: "settings:view",
  },
  {
    group: "Operations",
    section: "Savings",
    label: "Savings Accounts",
    link: "/savings",
    icon: "folder",
    permission: "savings:view",
  },
  {
    group: "Operations",
    section: "DPS",
    label: "DPS Accounts",
    link: "/dps",
    icon: "folder",
    permission: "dps:view",
  },
  {
    group: "Operations",
    section: "FDR",
    label: "FDR Accounts",
    link: "/fdr",
    icon: "folder",
    permission: "fdr:view",
  },
  {
    group: "Operations",
    section: "Transactions",
    label: "Transactions",
    link: "/transactions",
    icon: "folder",
    permission: "transactions:view",
  },
  {
    group: "Operations",
    section: "Collections",
    label: "Collections & Receipts",
    link: "/collections",
    icon: "folder",
    permission: "collections:view",
  },
  {
    group: "Credit",
    section: "Loans",
    label: "Loan Portfolio",
    link: "/loans",
    icon: "folder",
    permission: "loans:view",
  },
  {
    group: "Finance",
    section: "Accounting",
    label: "Accounting & Treasury",
    link: "/accounting",
    icon: "folder",
    permission: "accounting:view",
  },
  {
    group: "Finance",
    section: "Expenses",
    label: "Expenses & Income",
    link: "/expenses",
    icon: "folder",
    permission: "expenses:view",
  },
  {
    group: "Finance",
    section: "Profit",
    label: "Profit Distribution",
    link: "/profit",
    icon: "folder",
    permission: "profit:view",
  },
  {
    group: "People",
    section: "Payroll",
    label: "Employees & Payroll",
    link: "/payroll",
    icon: "users",
    permission: "payroll:view",
  },
  {
    group: "Reports",
    section: "Reports",
    label: "Reports & Closing",
    link: "/reports",
    icon: "folder",
    permission: "reports:view",
  },
  {
    group: "Reports",
    section: "Documents",
    label: "Document Register",
    link: "/documents",
    icon: "folder",
    permission: "members:view",
  },
  {
    group: "Reports",
    section: "Approvals",
    label: "Approval Inbox",
    link: "/approvals",
    icon: "folder",
    permission: "approvals:view",
  },
  {
    group: "Reports",
    section: "Notifications",
    label: "Notifications",
    link: "/notifications",
    icon: "folder",
  },
  {
    group: "Administration",
    section: "Society",
    label: "Society & Branches",
    link: "/society",
    icon: "settings",
    permission: "settings:view",
  },
  {
    group: "Administration",
    section: "Users",
    label: "Users & Roles",
    link: "/users",
    icon: "users",
    permission: "users:view",
  },
  {
    group: "Administration",
    section: "Numbering",
    label: "Numbering & Sequences",
    link: "/numbering",
    icon: "settings",
    permission: "settings:view",
  },
];

const hasPermission = (permissions, key) => {
  if (!key) return true;
  if (!Array.isArray(permissions) || permissions.length === 0) return true;
  return permissions.includes("*") || permissions.includes(key);
};

/** Flat `MENUS_*` rows understood by `lib/menuTree.js` / `Sidebar.jsx`. */
export const buildCosMenus = (permissions = []) =>
  MENUS.filter((menu) => hasPermission(permissions, menu.permission)).map(
    (menu, index) => ({
      MENUS_ID: `cos-${menu.link}`,
      MENUS_MNAME: menu.label,
      MENUS_LINKS: menu.link,
      MENUS_ORDER: index + 1,
      MENUS_ICONS: menu.icon,
      MODULE_NAME: menu.group,
      SUB_MODULE_NAME: menu.section,
      MODULE_ICONS: "folder",
    }),
  );

export default buildCosMenus;
