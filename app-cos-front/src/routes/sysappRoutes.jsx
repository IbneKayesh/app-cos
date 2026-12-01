import UsersPage from "@/pages/sysapp/users/UsersPage";

/**
 * Authenticated routes — rendered inside the app shell (Layout).
 */
export const sysappRoutes = [
  { path: "/sysapp/users", element: <UsersPage /> },
];

export default sysappRoutes;
