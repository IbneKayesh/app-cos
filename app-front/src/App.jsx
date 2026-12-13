import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from '@/components/layouts/Layout.jsx';
import Login from '@/pages/Login.jsx';
import Dashboard from '@/pages/Dashboard.jsx';
import JournalPage from '@/pages/journal/JournalPage.jsx';
import ReportsPage from '@/pages/reports/ReportsPage.jsx';
import SavingsTransactionsPage from '@/pages/savings-account/transactions/SavingsTransactionsPage.jsx';
import DpsTransactionsPage from '@/pages/transactions/DpsTransactionsPage.jsx';
import FdrTransactionsPage from '@/pages/fdr/FdrTransactionsPage.jsx';
import TransferPage from '@/pages/transactions/TransferPage.jsx';
import MemberTransferPage from '@/pages/transactions/MemberTransferPage.jsx';
import MemberPage from '@/pages/member/MemberPage.jsx';
import MemberProfile from '@/pages/member/MemberProfile.jsx';
import MemberStatement from '@/pages/member/MemberStatement.jsx';
import BranchPage from '@/pages/branch/BranchPage.jsx';
import SocietyPage from '@/pages/society/SocietyPage.jsx';
import ProductPage from '@/pages/product/ProductPage.jsx';
import ChartOfAccountPage from '@/pages/chart-of-account/ChartOfAccountPage.jsx';
import BranchesCoaPage from '@/pages/branches-coa/BranchesCoaPage.jsx';
import FinancialYearPage from '@/pages/financial-year/FinancialYearPage.jsx';
import AccountingPeriodPage from '@/pages/accounting-period/AccountingPeriodPage.jsx';
import SavingsAccountPage from '@/pages/savings-account/SavingsAccountPage.jsx';
import DpsAccountPage from '@/pages/dps-account/DpsAccountPage.jsx';
import FdrAccountPage from '@/pages/fdr/FdrAccountPage.jsx';
import LoanPage from '@/pages/loan/LoanPage.jsx';
import ExpenseEntryPage from '@/pages/expense/ExpenseEntryPage.jsx';
import ExpenseCategoryPage from '@/pages/expense/ExpenseCategoryPage.jsx';
import PartyPage from '@/pages/party/PartyPage.jsx';
import AuditLogPage from '@/pages/audit/AuditLogPage.jsx';
import MemberGroupPage from '@/pages/member-group/MemberGroupPage.jsx';
import MemberGroupDetailPage from '@/pages/member-group/MemberGroupDetailPage.jsx';
import EmployeeAccountPage from '@/pages/employee-account/EmployeeAccountPage.jsx';
import JLReportsPage from '@/pages/reports/JLReportsPage.jsx';
import EmployeeCollectionPage from '@/pages/transfers/employee-collection/EmployeeCollectionPage.jsx';
import { useAuth } from '@/context/AuthContext.jsx';

export default function App() {
  const { member } = useAuth();

  if (!member) return <Login />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/members" element={<MemberPage />} />
        <Route path="/members/:id" element={<MemberProfile />} />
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
        <Route path="/savings" element={<SavingsAccountPage />} />
        <Route path="/savings/transactions" element={<SavingsTransactionsPage />} />
        <Route path="/dps" element={<DpsAccountPage />} />
        <Route path="/dps/transactions" element={<DpsTransactionsPage />} />
        <Route path="/fdr" element={<FdrAccountPage />} />
        <Route path="/fdr/transactions" element={<FdrTransactionsPage />} />
        <Route path="/loans" element={<LoanPage />} />
        <Route path="/transfers" element={<TransferPage />} />
        <Route path="/transfers/member" element={<MemberTransferPage />} />
        <Route path="/expenses" element={<ExpenseEntryPage />} />
        <Route path="/expense-categories" element={<ExpenseCategoryPage />} />
        <Route path="/parties" element={<PartyPage />} />
        <Route path="/audit-logs" element={<AuditLogPage />} />
        <Route path="/journals" element={<JournalPage />} />
        <Route path="/reports" element={<JLReportsPage />} />
        <Route path="/employee-accounts" element={<EmployeeAccountPage />} />
        <Route path="/transfers/employee-collection" element={<EmployeeCollectionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
