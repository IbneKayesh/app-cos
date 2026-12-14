import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import Button from "@/components/Button.jsx";
import {
  IconFile,
  IconFolderClosed,
  IconFolderOpen,
  IconLogout,
} from "@/icons/index.jsx";

export const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ to: "/", label: "Dashboard", end: true }],
  },
  {
    label: "Members & Accounts",
    items: [
      { to: "/members", label: "Members" },
      { to: "/employee-accounts", label: "Employee Accounts" },
      { to: "/employee/transactions", label: "Employee Entries" },
      { to: "/savings", label: "Savings", end: true },
      { to: "/savings/transactions", label: "Savings Entries" },
      { to: "/dps", label: "DPS", end: true },
      { to: "/dps/transactions", label: "DPS Entries" },
      { to: "/fdr", label: "FDR", end: true },
      { to: "/fdr/transactions", label: "FDR Entries" },
      { to: "/loans", label: "Loans" },
      { to: "/transfers", label: "Transfers", end: true },
      { to: "/transfers/member", label: "Member Transfers" },
      { to: "/groups", label: "Member Groups" },
    ],
  },
  {
    label: "Accounting",
    items: [
      { to: "/journals", label: "Journals" },
      { to: "/reports", label: "Reports" },
      { to: "/parties", label: "Parties" },
      { to: "/financial-years", label: "Financial Years" },
      { to: "/accounting-periods", label: "Accounting Periods" },
      { to: "/expenses", label: "Expenses" },
      { to: "/expense-categories", label: "Expense Categories" },
      { to: "/chart-of-accounts", label: "Chart of Accounts" },
      { to: "/branches-coa", label: "Branch COA" },
      { to: "/audit-logs", label: "Audit Logs" },
    ],
  },
  {
    label: "Organisation",
    items: [
      { to: "/society", label: "Society" },
      { to: "/branches", label: "Branches" },
      { to: "/products", label: "Products" },
    ],
  },
];

/** Sidebar navigation, brand and signed-in user footer. */
export default function Sidebar({ hidden, menuOpen, onCloseMenu }) {
  const { member, logout } = useAuth();
  const location = useLocation();
  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries(NAV_GROUPS.map((group) => [group.label, true])),
  );

  // Make sure the group holding the current page is expanded.
  useEffect(() => {
    const activeGroup = NAV_GROUPS.find((group) =>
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

  const initials = (member?.name_en || "?")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <aside
        className={`sidebar ${hidden ? "sidebar-hidden" : ""} ${menuOpen ? "sidebar-open" : ""}`}
      >
        <div className="brand">
          <span className="brand-mark">S</span>
          <span className="brand-text">
            <strong>Samriddhi</strong>
            <small>Co-operative Society</small>
          </span>
        </div>

        <nav className="nav">
          {NAV_GROUPS.map((group) => (
            <div className="nav-group" key={group.label}>
              <button
                type="button"
                className={`nav-group-toggle ${openGroups[group.label] ? "is-open" : ""}`}
                aria-expanded={Boolean(openGroups[group.label])}
                onClick={() => toggleGroup(group.label)}
              >
                {openGroups[group.label] ? (
                  <IconFolderOpen size={15} />
                ) : (
                  <IconFolderClosed size={15} />
                )}
                <span className="nav-group-label">{group.label}</span>
              </button>

              {openGroups[group.label] &&
                group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={item.label}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    <IconFile size={14} />
                    <span className="nav-label">{item.label}</span>
                  </NavLink>
                ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <span className="avatar">{initials}</span>
            <span className="user-meta">
              <strong>{member?.name_en}</strong>
              <small>
                {member?.member_role} · {member?.branch_name}
              </small>
            </span>
          </div>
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
