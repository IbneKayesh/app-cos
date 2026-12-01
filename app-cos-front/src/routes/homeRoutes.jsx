import {
  HomePage,
  ExamplePage,
  SettingsPage,
  NotificationPages,
  ChangePasswordPage,
} from "@/pages";

/**
 * Shell routes that stay reachable without a menu entry — every one of these is
 * on the exception list in `lib/routeAccess.js`, so the guard lets them through.
 * The `*` catch-all now lives in `routes/index.jsx`, outside the guard.
 */
export const homeRoutes = [
  { index: true, element: <HomePage /> },
  { path: "components", element: <ExamplePage /> },
  { path: "settings", element: <SettingsPage /> },
  { path: "notifications", element: <NotificationPages /> },
  { path: "/change-password", element: <ChangePasswordPage /> },
];

export default homeRoutes;
