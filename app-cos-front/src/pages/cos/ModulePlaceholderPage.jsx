import { useLocation } from "react-router-dom";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import EmptyState from "@/components/EmptyState";
import { IconFolder } from "@/icons";

const MODULES = {
  "/collections": {
    title: "Collections",
    description:
      "Field collection batches, cash handovers and collector reconciliation are next in the build order.",
  },
  "/accounting": {
    title: "Accounting",
    description:
      "Chart of accounts, journals, trial balance and bank reconciliation are next in the build order.",
  },
  "/payroll": {
    title: "Employees & Payroll",
    description:
      "Employee records, salary structures, attendance and payroll runs are next in the build order.",
  },
  "/profit": {
    title: "Profit distribution",
    description:
      "Financial-year surplus, reserve allocation and member profit payments are next in the build order.",
  },
  "/reports": {
    title: "Reports",
    description:
      "The report catalogue and PDF/XLSX/CSV exports are next in the build order.",
  },
  "/users": {
    title: "Users & roles",
    description:
      "User invitations, branch assignments and role permissions are next in the build order.",
  },
};

const ModulePlaceholderPage = () => {
  const { pathname } = useLocation();
  const module = MODULES[pathname] || {
    title: "Module",
    description: "This screen is being connected to the COS API.",
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: module.title }]} />

      <PageCard title={module.title} subtitle="Catalogue ready, screen in progress">
        <EmptyState
          icon={<IconFolder size={20} />}
          title={`${module.title} is not connected yet`}
          description={module.description}
        />
      </PageCard>
    </div>
  );
};

export default ModulePlaceholderPage;
