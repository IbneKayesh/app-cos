import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import { IconCheck, IconTrash } from "@/icons";
import cx from "@/lib/cx";
import { useUI } from "@/context/AppUIContext";
import { useNotifications } from "@/context/NotificationContext";
import { formatRelativeTime } from "@/utils/datetime";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "read", label: "Read" },
];

/**
 * NotificationPages — full notification list, driven by the shared
 * NotificationContext (populated when saves succeed).
 *
 * The topbar panel and this page stay in sync: marking an item read above is
 * reflected here, and vice versa.
 */
const NotificationPages = () => {
  const {
    notifications,
    unreadCount,
    markRead,
    markUnread,
    markAllRead,
    remove,
    clearAll,
  } = useNotifications();
  const { showToast } = useUI();
  const [filter, setFilter] = useState("all");

  const visible = useMemo(() => {
    if (filter === "unread") return notifications.filter((item) => !item.read);
    if (filter === "read") return notifications.filter((item) => item.read);
    return notifications;
  }, [filter, notifications]);

  const emptyState =
    filter === "unread"
      ? { title: "No unread notifications", description: "You're all caught up." }
      : { title: "No notifications", description: "New activity will show up here." };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Notifications" }]} />

      <PageCard
        id="notifications"
        title="Notifications"
        subtitle={`${unreadCount} unread of ${notifications.length}`}
        actions={
          <>
            <Button
              label="Mark all read"
              icon={<IconCheck size={14} />}
              size="sm"
              variant="neutral"
              outlined
              disabled={unreadCount === 0}
              onClick={() => {
                markAllRead();
                showToast("All notifications marked as read", { type: "success" });
              }}
            />
            <Button
              label="Clear all"
              icon={<IconTrash size={14} />}
              size="sm"
              variant="danger"
              outlined
              disabled={notifications.length === 0}
              onClick={() => {
                clearAll();
                showToast("Notifications cleared", { type: "info" });
              }}
            />
          </>
        }
      >
        <div className="stack">
          <div className="row">
            {FILTERS.map((item) => {
              const count =
                item.id === "unread"
                  ? unreadCount
                  : item.id === "read"
                    ? notifications.length - unreadCount
                    : notifications.length;

              return (
                <Button
                  key={item.id}
                  label={`${item.label} (${count})`}
                  size="sm"
                  variant={filter === item.id ? "primary" : "neutral"}
                  outlined={filter !== item.id}
                  onClick={() => setFilter(item.id)}
                />
              );
            })}
          </div>

          {visible.length === 0 ? (
            <EmptyState
              title={emptyState.title}
              description={emptyState.description}
              size="sm"
            />
          ) : (
            <ul className="notification-list notification-list-page">
              {visible.map((item) => (
                <li
                  key={item.id}
                  className={cx(
                    "notification-item",
                    "is-static",
                    `notification-item-${item.variant}`,
                    !item.read && "is-unread",
                  )}
                >
                  <span
                    className={cx("notification-dot", `notification-dot-${item.variant}`)}
                    aria-hidden="true"
                  />

                  <div className="notification-body">
                    <div className="notification-head">
                      <span className="notification-title">{item.title}</span>
                      {!item.read && <span className="notification-new">New</span>}
                    </div>
                    <p className="notification-message">{item.message}</p>
                    <span className="notification-time">
                      {formatRelativeTime(item.time)} · {item.title}
                    </span>
                  </div>

                  <div className="notification-actions">
                    <Button
                      label={item.read ? "Mark unread" : "Mark read"}
                      size="sm"
                      variant={item.read ? "neutral" : "info"}
                      outlined
                      onClick={() => (item.read ? markUnread(item.id) : markRead(item.id))}
                    />
                    {item.link && (
                      <Link to={item.link} className="btn btn-primary btn-sm btn-text">
                        Open
                      </Link>
                    )}
                    <Button
                      icon={<IconTrash size={14} />}
                      size="sm"
                      variant="danger"
                      outlined
                      aria-label={`Remove ${item.id}`}
                      onClick={() => remove(item.id)}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PageCard>
    </div>
  );
};

export default NotificationPages;
