import { createContext, useCallback, useContext, useMemo, useState } from "react";

const NotificationContext = createContext(null);

const NOTIFICATION_VARIANTS = [
  "primary",
  "info",
  "success",
  "warning",
  "danger",
  "neutral",
];

let notificationSeq = 0;

/**
 * createNotification — build one notification object.
 *
 *   createNotification({ title: "PO created", message: resp.MESSAGE, variant: "success" });
 */
const createNotification = ({
  title,
  message = "",
  variant = "info",
  link = null,
  read = false,
} = {}) => ({
  id: `NTF-${Date.now().toString(36).toUpperCase()}-${++notificationSeq}`,
  title,
  message,
  variant: NOTIFICATION_VARIANTS.includes(variant) ? variant : "info",
  time: new Date().toISOString(),
  read,
  link,
});

/**
 * useNotifications — shared notification state.
 *
 *   const { notifications, unreadCount, addNotification, markRead, markAllRead, remove, clearAll } = useNotifications();
 *
 *   addNotification({ title: "PO created", message: resp.MESSAGE, variant: "success", link: "/scm/import-po" });
 *
 * Both the topbar panel and the Notifications page read from here, so marking
 * something read in one place updates the other immediately.
 */
export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within <NotificationProvider>");
  }
  return context;
};

/**
 * NotificationProvider — holds the session's notifications in memory. Items are
 * added with `addNotification()` when a save submit succeeds or fails.
 * Notifications are NOT persisted and NO API is called for them.
 */
export const NotificationProvider = ({ children, items = [] }) => {
  const [notifications, setNotifications] = useState(() => [...items]);

  /** Adds a notification, newest first — `createNotification` fills the gaps. */
  const addNotification = useCallback((notification) => {
    setNotifications((previous) => [createNotification(notification), ...previous]);
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((previous) =>
      previous.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }, []);

  const markUnread = useCallback((id) => {
    setNotifications((previous) =>
      previous.map((item) => (item.id === id ? { ...item, read: false } : item)),
    );
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((previous) => previous.map((item) => ({ ...item, read: true })));
  }, []);

  const remove = useCallback((id) => {
    setNotifications((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const clearAll = useCallback(() => setNotifications([]), []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      addNotification,
      markRead,
      markUnread,
      markAllRead,
      remove,
      clearAll,
    }),
    [
      addNotification,
      clearAll,
      markAllRead,
      markRead,
      markUnread,
      notifications,
      remove,
      unreadCount,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
  );
};

export default NotificationProvider;
