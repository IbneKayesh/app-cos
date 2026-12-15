import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from '@/components/layouts/Layout.jsx';
import Login from '@/pages/Login.jsx';
import Dashboard from '@/pages/Dashboard.jsx';

import MemberPage from '@/pages/member/MemberPage.jsx';
import MemberStatement from '@/pages/member/MemberStatement.jsx';
import SavingsAccountPage from '@/pages/savings-account/SavingsAccountPage.jsx';
import SavingsTransactionsPage from '@/pages/transactions/savings/SavingsTransactionsPage.jsx';
import DpsAccountPage from '@/pages/dps-account/DpsAccountPage.jsx';
import EmployeeTransactionsPage from '@/pages/transactions/employees/EmployeeTransactionsPage.jsx';
import FdrAccountPage from '@/pages/fdr-account/FdrAccountPage.jsx';


import JournalPage from '@/pages/journal/JournalPage.jsx';
import ReportsPage from '@/pages/reports/ReportsPage.jsx';
import FdrTransactionsPage from '@/pages/fdr-account/FdrTransactionsPage.jsx';
import TransferPage from '@/pages/transactions/TransferPage.jsx';
import MemberTransferPage from '@/pages/transactions/members/MemberTransferPage.jsx';
import BranchPage from '@/pages/branch/BranchPage.jsx';
import SocietyPage from '@/pages/society/SocietyPage.jsx';
import ProductPage from '@/pages/product/ProductPage.jsx';
import ChartOfAccountPage from '@/pages/chart-of-account/ChartOfAccountPage.jsx';
import BranchesCoaPage from '@/pages/branches-coa/BranchesCoaPage.jsx';
import FinancialYearPage from '@/pages/financial-year/FinancialYearPage.jsx';
import AccountingPeriodPage from '@/pages/accounting-period/AccountingPeriodPage.jsx';

import LoanPage from '@/pages/loan/LoanPage.jsx';
import ExpenseEntryPage from '@/pages/expense/ExpenseEntryPage.jsx';
import ExpenseCategoryPage from '@/pages/expense/ExpenseCategoryPage.jsx';
import PartyPage from '@/pages/party/PartyPage.jsx';
import AuditLogPage from '@/pages/audit/AuditLogPage.jsx';
import LoginSessionPage from '@/pages/login-session/LoginSessionPage.jsx';
import MemberGroupPage from '@/pages/member-group/MemberGroupPage.jsx';
import MemberGroupDetailPage from '@/pages/member-group/MemberGroupDetailPage.jsx';
import JLReportsPage from '@/pages/reports/JLReportsPage.jsx';
import PartySubledgerPage from '@/pages/reports/PartySubledgerPage.jsx';
import ExamplePage from '@/pages/ExamplePage.jsx';
import ApprovalPage from '@/pages/approval/ApprovalPage.jsx';
import NotificationsPage from '@/pages/notifications/NotificationsPage.jsx';
import { useAuth } from '@/context/AuthContext.jsx';

const APP_NAME = 'Samriddhi Co-operative Society';

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/members': 'Members',
  '/savings': 'Savings',
  '/savings/transactions': 'Savings Entries',
  '/dps': 'DPS',
  '/employee/transactions': 'Employee Entries',
  '/fdr': 'FDR',
  '/fdr/transactions': 'FDR Entries',
  '/loans': 'Loans',
  '/transfers': 'Transfers',
  '/transfers/member': 'Member Transfers',
  '/groups': 'Member Groups',
  '/journals': 'Journals',
  '/reports': 'Reports',
  '/reports/sub-ledger': 'Sub-Ledger Balance',
  '/reports/party-subledger': 'Party Sub-Ledger',
  '/parties': 'Parties',
  '/financial-years': 'Financial Years',
  '/accounting-periods': 'Accounting Periods',
  '/expenses': 'Expenses',
  '/expense-categories': 'Expense Categories',
  '/chart-of-accounts': 'Chart of Accounts',
  '/branches-coa': 'Branch COA',
  '/audit-logs': 'Audit Logs',
  '/login-sessions': 'Login Sessions',
  '/society': 'Society',
  '/branches': 'Branches',
  '/products': 'Products',
  '/examples': 'Examples',
  '/approvals': 'Approvals',
  '/notifications': 'Notifications',
};

/** Longest known route that starts the current path, so detail pages get a name. */
function pageTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const match = Object.keys(PAGE_TITLES)
    .filter((path) => path !== '/' && pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];
  return match ? PAGE_TITLES[match] : null;
}

export default function App() {
  const { member } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    const title = pageTitle(pathname);
    document.title = title ? `${title} · ${APP_NAME}` : APP_NAME;
  }, [pathname]);

  if (!member) return <Login />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/approvals" element={<ApprovalPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/members" element={<MemberPage />} />
        <Route path="/savings" element={<SavingsAccountPage />} />
        <Route path="/savings/transactions" element={<SavingsTransactionsPage />} />
        <Route path="/dps" element={<DpsAccountPage />} />
        <Route path="/employee/transactions" element={<EmployeeTransactionsPage />} />

        <Route path="/members/:id/statement" element={<MemberStatement />} />
        <Route path="/groups" element={<MemberGroupPage />} />
        <Route path="/groups/:id" element={<MemberGroupDetailPage />} />
        <Route path="/society" element={<SocietyPage />} />
        <Route path="/branches" element={<BranchPage />} />
        <Route path="/products" element={<ProductPage />} />
        <Route path="/chart-of-accounts" element={<ChartOfAccountPage />} />
        <Route path="/branches-coa" element={<BranchesCoaPage />} />
        <Route path="/financial-years" element={<FinancialYearPage />} />
        <Route path="/accounting-periods" element={<AccountingPeriodPage />} />
        <Route path="/fdr" element={<FdrAccountPage />} />
        <Route path="/fdr/transactions" element={<FdrTransactionsPage />} />
        <Route path="/loans" element={<LoanPage />} />
        <Route path="/transfers" element={<TransferPage />} />
        <Route path="/transfers/member" element={<MemberTransferPage />} />
        <Route path="/expenses" element={<ExpenseEntryPage />} />
        <Route path="/expense-categories" element={<ExpenseCategoryPage />} />
        <Route path="/parties" element={<PartyPage />} />
        <Route path="/audit-logs" element={<AuditLogPage />} />
        <Route path="/login-sessions" element={<LoginSessionPage />} />
        <Route path="/journals" element={<JournalPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/reports/sub-ledger" element={<JLReportsPage />} />
        <Route path="/reports/party-subledger" element={<PartySubledgerPage />} />
        {import.meta.env.DEV && (
          <Route path="/examples" element={<ExamplePage />} />
        )}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
