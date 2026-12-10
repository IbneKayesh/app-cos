import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Journals from './pages/Journals.jsx';
import MemberPages from './pages/MemberPages.jsx';
import MemberProfile from './pages/MemberProfile.jsx';
import MemberStatement from './pages/MemberStatement.jsx';
import BranchPages from './pages/BranchPages.jsx';
import ProductPages from './pages/ProductPages.jsx';
import ChartOfAccountPages from './pages/ChartOfAccountPages.jsx';
import SavingsAccountPages from './pages/SavingsAccountPages.jsx';
import DpsAccountPages from './pages/DpsAccountPages.jsx';
import DpsSchedulePages from './pages/DpsSchedulePages.jsx';
import { useAuth } from './context/AuthContext.jsx';

export default function App() {
  const { member } = useAuth();

  if (!member) return <Login />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/members" element={<MemberPages />} />
        <Route path="/members/:id" element={<MemberProfile />} />
        <Route path="/members/:id/statement" element={<MemberStatement />} />
        <Route path="/branches" element={<BranchPages />} />
        <Route path="/products" element={<ProductPages />} />
        <Route path="/chart-of-accounts" element={<ChartOfAccountPages />} />
        <Route path="/savings" element={<SavingsAccountPages />} />
        <Route path="/dps" element={<DpsAccountPages />} />
        <Route path="/schedules" element={<DpsSchedulePages />} />
        <Route path="/journals" element={<Journals />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
