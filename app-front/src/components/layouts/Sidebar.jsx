import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import Button from "@/components/Button.jsx";
import { getItem, setItem } from "@/lib/storage.js";
import {
  IconClose,
  IconFile,
  IconFolderClosed,
  IconFolderOpen,
  IconLogout,
  IconSearch,
} from "@/icons/index.jsx";

export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [
      { to: "/", label: "Dashboard", end: true },
      { to: "/approvals", label: "Approvals" },
      { to: "/notifications", label: "Notifications" },
      { to: "/examples", label: "Examples", dev: true },
    ],
  },
  {
    label: "Members & Accounts",
    items: [
      { to: "/banks", label: "Banks" },
      { to: "/members", label: "Members" },
      { to: "/parties", label: "Parties" },
      { to: "/chart-accounts", label: "Chart Accounts" },
      { to: "/savings", label: "Savings", end: true },
      { to: "/savings/transactions", label: "Savings Entries" },
      { to: "/dps", label: "DPS", end: true },
      { to: "/fdr", label: "FDR", end: true },
      { to: "/employee/transactions", label: "Employee Entries" },
      { to: "/loans", label: "Loans" },
      { to: "/transfers/member", label: "Member Transfers" },
      { to: "/groups", label: "Member Groups" },
    ],
  },
  {
    label: "Accounting",
    items: [
      { to: "/journals", label: "Journals" },
      { to: "/reports", label: "Reports", end: true },
      { to: "/reports/sub-ledger", label: "Sub-Ledger Balance" },
      { to: "/reports/party-subledger", label: "Party Sub-Ledger" },
      { to: "/expenses", label: "Expenses" },
      { to: "/expense-categories", label: "Expense Categories" },
      { to: "/financial-years", label: "Financial Years" },
      { to: "/accounting-periods", label: "Accounting Periods" },
      { to: "/chart-of-accounts", label: "Chart of Accounts" },
      { to: "/branches-coa", label: "Branch COA" },
    ],
  },
  {
    label: "Organisation",
    items: [
      { to: "/society", label: "Society" },
      { to: "/branches", label: "Branches" },
      { to: "/products", label: "Products" },
      { to: "/login-sessions", label: "Login Sessions" },
      { to: "/audit-logs", label: "Audit Logs" },
    ],
  },
];

/** Sidebar navigation, brand and signed-in user footer. */
export default function Sidebar({ hidden, menuOpen, onCloseMenu }) {
  const { logout } = useAuth();
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState(() => ({
    ...Object.fromEntries(NAV_GROUPS.map((group) => [group.label, true])),
    ...getItem("openGroups", {}),
  }));
  const [query, setQuery] = useState("");

  // Dev-only items, such as Examples, are hidden in a production build.
  const groups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.dev || import.meta.env.DEV),
  })).filter((group) => group.items.length > 0);

  const needle = query.trim().toLowerCase();
  const matches = needle
    ? groups.flatMap((group) =>
        group.items
          .filter((item) => item.label.toLowerCase().includes(needle))
          .map((item) => ({ ...item, group: group.label })),
      )
    : [];

  useEffect(() => {
    setItem("openGroups", openGroups);
  }, [openGroups]);

  // Make sure the group holding the current page is expanded.
  useEffect(() => {
    const activeGroup = groups.find((group) =>
      group.items.some((item) =>
        item.end
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to),
      ),
    );

    if (activeGroup) {
      setOpenGroups((current) =>
        current[activeGroup.label]
          ? current
          : { ...current, [activeGroup.label]: true },
      );
    }
  }, [location.pathname]);

  const toggleGroup = (label) =>
    setOpenGroups((current) => ({ ...current, [label]: !current[label] }));

  return (
    <>
      <aside
        className={`sidebar ${hidden ? "sidebar-hidden" : ""} ${menuOpen ? "sidebar-open" : ""}`}
      >
        <div className="sidebar-search">
          <IconSearch size={14} className="sidebar-search-icon" />
          <input
            type="search"
            className="sidebar-search-input"
            value={query}
            placeholder="Search menus..."
            aria-label="Search menus"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery("");
            }}
          />
          {query && (
            <button
              type="button"
              className="sidebar-search-clear"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <IconClose size={12} />
            </button>
          )}
        </div>

        <nav className="nav">
          {needle ? (
            matches.length > 0 ? (
              <div className="nav-group">
                <span className="nav-search-label">
                  {matches.length} {matches.length === 1 ? "result" : "results"}
                </span>
                {matches.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={`${item.group} · ${item.label}`}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                    onClick={onCloseMenu}
                  >
                    <IconFile size={14} />
                    <span className="nav-label">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            ) : (
              <p className="nav-search-empty">
                No menu matches “{query.trim()}”.
              </p>
            )
          ) : (
            groups.map((group) => (
              <div className="nav-group" key={group.label}>
                <button
                  type="button"
                  className={`nav-group-toggle ${openGroups[group.label] ? "is-open" : ""}`}
                  aria-expanded={Boolean(openGroups[group.label])}
                  aria-controls={`nav-group-${group.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => toggleGroup(group.label)}
                >
                  {openGroups[group.label] ? (
                    <IconFolderOpen size={15} />
                  ) : (
                    <IconFolderClosed size={15} />
                  )}
                  <span className="nav-group-label">{group.label}</span>
                </button>

                <div
                  id={`nav-group-${group.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  className="nav-items"
                  hidden={!openGroups[group.label]}
                >
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={item.label}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                      }
                      onClick={onCloseMenu}
                    >
                      <IconFile size={14} />
                      <span className="nav-label">{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            ))
          )}
        </nav>

        <div className="sidebar-footer">
          <Button
            variant="ghost"
            size="sm"
            icon={<IconLogout />}
            onClick={logout}
          >
            <span className="btn-label">Sign out</span>
          </Button>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="scrim"
          aria-label="Close menu"
          onClick={onCloseMenu}
        />
      )}
    </>
  );
}
