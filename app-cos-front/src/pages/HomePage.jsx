import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import Chip from "@/components/Chip";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import DataTable from "@/components/DataTable";
import EmptyState from "@/components/EmptyState";
import { useApp } from "@/context/AppContext";
import { useNotifications } from "@/context/NotificationContext";
import useDashboardLayout from "@/hooks/useDashboardLayout";
import useNow from "@/hooks/useNow";
import {
  formatClock,
  formatLongDate,
  formatShortDate,
  formatRelativeTime,
} from "@/utils/datetime";
import {
  DEMO_PENDING_APPROVALS,
  DEMO_STOCK_ALERTS,
  formatNumber,
  stockAlertStatus,
} from "@/lib/dashboard";
import cx from "@/lib/cx";
import {
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconClock,
  IconClose,
  IconEdit,
  IconEye,
  IconRefresh,
  IconUser,
} from "@/icons";

/** How many notifications the activity block shows. */
const ACTIVITY_LIMIT = 5;

/** Dashboard blocks in their default order — the ids a saved layout stores. */
const BLOCK_IDS = ["approvals", "stock", "activity"];

const BLOCK_LABELS = {
  approvals: "Pending approvals",
  stock: "Stock alerts",
  activity: "Recent activity",
};

/** Half-width blocks sit side by side; the activity feed takes a full row. */
const BLOCK_SPANS = {
  approvals: "col-span-6",
  stock: "col-span-6",
  activity: "col-span-12",
};

const APPROVAL_VARIANTS = {
  Pending: "warning",
  Awaiting: "info",
  "On hold": "neutral",
};

const STOCK_VARIANTS = {
  Critical: "danger",
  Low: "warning",
};

/** One labelled value block on the dashboard. */
const InfoTile = ({
  label,
  icon = null,
  media = null,
  value = null,
  detail = null,
}) => (
  <div className="stack stack-sm">
    <div className="row">
      {icon}
      <p className="section-label">{label}</p>
    </div>
    <div className="row">
      {media}
      <div className="stack stack-sm">
        {value && <p className="page-card-title">{value}</p>}
        {detail && <p className="text-muted">{detail}</p>}
      </div>
    </div>
  </div>
);

const APPROVAL_COLUMNS = [
  { key: "id", header: "Reference", sortable: true, width: "7rem" },
  { key: "supplier", header: "Supplier", sortable: true },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    sortable: true,
    sortValue: (row) => row.amount,
    body: (row) => formatNumber(row.amount),
  },
  {
    key: "status",
    header: "Status",
    body: (row) => (
      <Badge
        value={row.status}
        variant={APPROVAL_VARIANTS[row.status] || "neutral"}
        size="sm"
      />
    ),
  },
];

const STOCK_COLUMNS = [
  { key: "item", header: "Item", sortable: true },
  { key: "warehouse", header: "Warehouse", width: "6.5rem" },
  { key: "onHand", header: "On hand", align: "right", sortable: true },
  { key: "reorderLevel", header: "Reorder at", align: "right", sortable: true },
  {
    key: "status",
    header: "Status",
    body: (row) => {
      const status = stockAlertStatus(row);
      return (
        <Badge
          value={status}
          variant={STOCK_VARIANTS[status] || "neutral"}
          size="sm"
        />
      );
    },
  },
];

/**
 * HomePage — clean landing page inside the app shell.
 *
 * Session tiles on top (user + avatar/role, live date/time, login time) and the
 * dashboard blocks below (pending approvals, stock alerts, recent activity).
 *
 * Blocks can be reordered and hidden: the layout is stored per user on this
 * device (see `useDashboardLayout`), so everyone arranges their own copy.
 * Demo rows come from `lib/dashboard.js`; notifications come from the shared
 * NotificationContext.
 */
const HomePage = () => {
  const navigate = useNavigate();
  const { displayName, user, isAuthenticated, loginAt } = useApp();
  const { notifications, unreadCount } = useNotifications();
  const [customising, setCustomising] = useState(false);
  const now = useNow();

  const userId = user?.USERS_ID || user?.USERS_UNAME || null;
  const { visibleIds, hiddenIds, move, hide, show, reset, isCustomised } =
    useDashboardLayout(BLOCK_IDS, userId);

  const role =
    user?.USERS_MASTR || user?.MASTR_UNAME || user?.USERS_EMAIL || null;
  const activity = notifications.slice(0, ACTIVITY_LIMIT);

  /** Reorder / hide buttons for one block (only while customising). */
  const layoutControls = (id) => {
    const index = visibleIds.indexOf(id);
    const label = BLOCK_LABELS[id];

    return (
      <>
        <Button
          icon={<IconChevronUp size={14} />}
          size="sm"
          variant="neutral"
          outlined
          aria-label={`Move ${label} up`}
          title="Move up"
          disabled={index <= 0}
          onClick={() => move(id, -1)}
        />
        <Button
          icon={<IconChevronDown size={14} />}
          size="sm"
          variant="neutral"
          outlined
          aria-label={`Move ${label} down`}
          title="Move down"
          disabled={index === visibleIds.length - 1}
          onClick={() => move(id, 1)}
        />
        {visibleIds.length > 1 && (
          <Button
            icon={<IconClose size={14} />}
            size="sm"
            variant="danger"
            outlined
            aria-label={`Hide ${label}`}
            title="Hide block"
            onClick={() => hide(id)}
          />
        )}
      </>
    );
  };

  const renderBlock = (id) => {
    const controls = customising ? layoutControls(id) : null;

    if (id === "approvals") {
      return (
        <PageCard
          title="Pending approvals (work in progress)"
          subtitle={`${DEMO_PENDING_APPROVALS.length} waiting for action`}
          actions={
            <>
              <Button
                label="Open"
                size="sm"
                variant="help"
                text
                onClick={() => navigate("/scm/local-po")}
              />
              {controls}
            </>
          }
        >
          <DataTable
            columns={APPROVAL_COLUMNS}
            rows={DEMO_PENDING_APPROVALS}
            dense
            striped
            pagination={false}
            emptyTitle="Nothing waiting for approval"
            emptyDescription="New requests will show up here."
          />
        </PageCard>
      );
    }

    if (id === "stock") {
      return (
        <PageCard
          title="Stock alerts (work in progress)"
          subtitle={`${DEMO_STOCK_ALERTS.length} items at or below reorder level`}
          actions={
            <>
              <Button
                label="Open"
                size="sm"
                variant="help"
                text
                onClick={() => navigate("/scm/local-po")}
              />
              {controls}
            </>
          }
        >
          <DataTable
            columns={STOCK_COLUMNS}
            rows={DEMO_STOCK_ALERTS}
            dense
            striped
            pagination={false}
            emptyTitle="Stock levels are healthy"
            emptyDescription="Items below their reorder level will show up here."
          />
        </PageCard>
      );
    }

    return (
      <PageCard
        title="Recent activity"
        subtitle={`${unreadCount} unread of ${notifications.length}`}
        actions={
          <>
            <Button
              label="View all"
              size="sm"
              variant="help"
              outlined
              onClick={() => navigate("/notifications")}
            />
            {controls}
          </>
        }
      >
        {activity.length === 0 ? (
          <EmptyState
            title="No activity yet"
            description="Approvals, postings and alerts will show up here."
            size="sm"
          />
        ) : (
          <ul className="notification-list notification-list-page">
            {activity.map((item) => (
              <li
                key={item.id}
                className={cx(
                  "notification-item",
                  "is-static",
                  !item.read && "is-unread",
                )}
              >
                <span
                  className={cx(
                    "notification-dot",
                    `notification-dot-${item.variant}`,
                  )}
                  aria-hidden="true"
                />
                <div className="notification-body">
                  <div className="notification-head">
                    <span className="notification-title">{item.title}</span>
                    {!item.read && (
                      <span className="notification-new">New</span>
                    )}
                  </div>
                  <p className="notification-message">{item.message}</p>
                  <span className="notification-time">
                    {formatRelativeTime(item.time)} · {item.id}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </PageCard>
    );
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
    }
  }, []);

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Overview" }]} />

      <PageCard
        title="Home"
        subtitle={
          customising
            ? "Move blocks with the arrows, hide what you don't need — saved for your user on this device"
            : "Your ERP workspace"
        }
        actions={
          <>
            <Chip
              label={isAuthenticated ? "Signed in" : "Not signed in"}
              variant={isAuthenticated ? "success" : "warning"}
              outlined
            />
            {hiddenIds.length > 0 && (
              <Chip
                label={`${hiddenIds.length} hidden`}
                variant="neutral"
                outlined
              />
            )}
            {isCustomised && (
              <Button
                label="Restore"
                size="sm"
                variant="neutral"
                outlined
                icon={<IconRefresh size={14} />}
                onClick={reset}
              />
            )}
            <Button
              label={customising ? "Done" : "Customise"}
              size="sm"
              variant={customising ? "success" : "help"}
              outlined
              icon={
                customising ? <IconCheck size={14} /> : <IconEdit size={14} />
              }
              onClick={() => setCustomising((value) => !value)}
            />
          </>
        }
      >
        <div className="grid">
          <div className="col-span-4">
            <InfoTile
              label="Logged user"
              icon={<IconUser size={14} />}
              media={<Avatar user={user} name={displayName} size="lg" />}
              value={displayName}
              detail={
                isAuthenticated
                  ? role || "Signed-in session"
                  : "Sign in to personalise this page"
              }
            />
          </div>

          <div className="col-span-4">
            <InfoTile
              label="Current date & time"
              icon={<IconCalendar size={14} />}
              value={formatClock(now)}
              detail={formatLongDate(now)}
            />
          </div>

          <div className="col-span-4">
            <InfoTile
              label="Login time"
              icon={<IconClock size={14} />}
              value={loginAt ? formatClock(loginAt) : "—"}
              detail={
                loginAt
                  ? `${formatShortDate(loginAt)} · ${formatRelativeTime(loginAt)}`
                  : "No session recorded yet"
              }
            />
          </div>
        </div>
      </PageCard>

      {customising && hiddenIds.length > 0 && (
        <div className="row">
          <span className="section-label">Hidden</span>
          {hiddenIds.map((id) => (
            <Button
              key={id}
              label={BLOCK_LABELS[id]}
              icon={<IconEye size={14} />}
              size="sm"
              variant="neutral"
              outlined
              onClick={() => show(id)}
            />
          ))}
        </div>
      )}

      {visibleIds.length === 0 ? (
        <PageCard
          title="Your dashboard is empty"
          subtitle="Every block is hidden"
        >
          <EmptyState
            title="No blocks to show"
            description="Restore the default blocks to fill this page again."
            size="sm"
            action={
              <Button
                label="Restore blocks"
                icon={<IconRefresh />}
                size="sm"
                onClick={reset}
              />
            }
          />
        </PageCard>
      ) : (
        <div className="grid">
          {visibleIds.map((id) => (
            <div key={id} className={BLOCK_SPANS[id]}>
              {renderBlock(id)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
