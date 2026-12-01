import ChartOfAccountsPage from "@/pages/acts/chart-of-accounts/ChartOfAccountsPage";

/**
 * Authenticated routes — rendered inside the app shell (Layout).
 */
export const accountsRoutes = [
  { path: "/acts/chart-of-accounts/", element: <ChartOfAccountsPage /> },
];

export default accountsRoutes;
