import { createBrowserRouter } from "react-router-dom";
import { Layout, NotFoundPage } from "@/pages";
import RequireMenuAccess from "./RequireMenuAccess";
import { authRoutes } from "./authRoutes";
import { homeRoutes } from "./homeRoutes";
import { localScmRoutes } from "./localScmRoutes";
import { importScmRoutes } from "./importScmRoutes";
import { productionRoutes } from "./productionRoutes";
import { rfqRoutes } from "./rfqRoutes";
import { accountsRoutes } from "./accountsRoutes";
import { sysappRoutes } from "./sysappRoutes";

/**
 * Every page rendered inside the shell. The same list is handed to Layout so
 * Desktop UI mode can resolve a sidebar link to its page without navigating the
 * URL (see `pages/layout/DesktopWindows.jsx`).
 */
const appShellPageRoutes = [
  ...homeRoutes,
  ...localScmRoutes,
  ...importScmRoutes,
  ...productionRoutes,
  ...rfqRoutes,
  ...accountsRoutes,
  ...sysappRoutes,
];

/**
 * Route tree:
 *   /login    -> LoginPage (public)
 *   /         -> Layout (app shell)
 *     every page inside the shell is behind RequireMenuAccess: it only opens
 *     URLs that came back as menus at login, plus the exceptions listed in
 *     `lib/routeAccess.js` (home, components, settings, notifications, print)
 *     *       -> NotFoundPage — kept OUTSIDE the guard, so an unknown path is
 *                still a 404 and not a "no access" screen
 */
export const router = createBrowserRouter(
  [
    ...authRoutes,
    {
      path: "/",
      element: <Layout pageRoutes={appShellPageRoutes} />,
      children: [
        {
          // Fail closed: a page has to be in the login menus to open it.
          element: <RequireMenuAccess />,
          children: appShellPageRoutes,
        },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ],
  // Served under /mrp/ (see vite.config.js `base`). The basename lives here,
  // NOT on a wrapping <Router>, because <RouterProvider> is itself a Router.
  { basename: "/mrp/" },
);

export default router;
