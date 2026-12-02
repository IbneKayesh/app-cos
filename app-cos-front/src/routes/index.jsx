import { createBrowserRouter } from "react-router-dom";
import {
  Layout,
  NotFoundPage,
  LoginPage,
  DashboardPage,
  MembersPage,
  AccountsPage,
  ProductsPage,
  SavingsPage,
  DpsPage,
  FdrPage,
  TransactionsPage,
  CollectionsPage,
  LoansPage,
  AccountingPage,
  ExpensesIncomePage,
  PayrollPage,
  ProfitPage,
  ReportsPage,
  DocumentsPage,
  ApprovalsPage,
  NotificationsPage,
  NumberingPage,
  UsersPage,
  SocietyPage,
  SettingsPage,
  NotificationPages,
  ChangePasswordPage,
} from "@/pages";
import RequireAuth from "./RequireAuth";
import RequireMenuAccess from "./RequireMenuAccess";

/**
 * Every screen rendered inside the shell. The same list is handed to Layout so
 * Desktop UI mode can resolve a sidebar link to its page.
 */
const appShellPageRoutes = [
  { index: true, element: <DashboardPage /> },
  { path: "members", element: <MembersPage /> },
  { path: "accounts", element: <AccountsPage /> },
  { path: "products", element: <ProductsPage /> },
  { path: "savings", element: <SavingsPage /> },
  { path: "dps", element: <DpsPage /> },
  { path: "fdr", element: <FdrPage /> },
  { path: "transactions", element: <TransactionsPage /> },
  { path: "collections", element: <CollectionsPage /> },
  { path: "loans", element: <LoansPage /> },
  { path: "accounting", element: <AccountingPage /> },
  { path: "expenses", element: <ExpensesIncomePage /> },
  { path: "payroll", element: <PayrollPage /> },
  { path: "profit", element: <ProfitPage /> },
  { path: "reports", element: <ReportsPage /> },
  { path: "documents", element: <DocumentsPage /> },
  { path: "approvals", element: <ApprovalsPage /> },
  { path: "notifications", element: <NotificationsPage /> },
  { path: "numbering", element: <NumberingPage /> },
  { path: "users", element: <UsersPage /> },
  { path: "society", element: <SocietyPage /> },
  { path: "settings", element: <SettingsPage /> },
  { path: "notifications-legacy", element: <NotificationPages /> },
  { path: "change-password", element: <ChangePasswordPage /> },
];

/**
 * Route tree:
 *   /login  -> LoginPage (public)
 *   /       -> Layout (app shell)
 *     every page is behind RequireMenuAccess, which only opens links present in
 *     the menu generated from the login permissions, plus the exception list.
 *     *      -> NotFoundPage, kept outside the guard so unknown paths stay 404.
 */
export const router = createBrowserRouter(
  [
    { path: "/login", element: <LoginPage /> },
    {
      element: <RequireAuth />,
      children: [
        {
          path: "/",
          element: <Layout pageRoutes={appShellPageRoutes} />,
          children: [
            {
              element: <RequireMenuAccess />,
              children: appShellPageRoutes,
            },
            { path: "*", element: <NotFoundPage /> },
          ],
        },
      ],
    },
  ],
  { basename: "/cos/" },
);

export default router;
