import { useMemo, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import useApiData from "@/hooks/cos/useApiData";
import { useUI } from "@/context/AppUIContext";
import { apiGet } from "@/utils/api";
import {
  downloadCsv,
  formatDate,
  formatMoney,
  formatNumber,
  statusVariant,
} from "@/lib/format";
import { IconCheck, IconDownload, IconFolder, IconUsers, IconWarning } from "@/icons";

const REPORTS = [
  {
    code: "member-register",
    title: "Member register",
    description: "Every member with contact, branch, shares and joining date.",
    path: "members?pageSize=100",
    fileName: "member-register.csv",
    columns: [
      { key: "member_no", header: "Member no" },
      { key: "name_en", header: "Name" },
      { key: "phone", header: "Phone" },
      { key: "branch_name", header: "Branch" },
      { key: "share_count", header: "Shares" },
      { key: "joining_date", header: "Joined" },
      { key: "status", header: "Status" },
    ],
  },
  {
    code: "account-register",
    title: "Account register",
    description: "Savings, DPS, FDR and loan member accounts with live balances.",
    path: "accounts?pageSize=100",
    fileName: "account-register.csv",
    columns: [
      { key: "account_no", header: "Account" },
      { key: "member_no", header: "Member no" },
      { key: "member_name", header: "Member" },
      { key: "product_name", header: "Product" },
      { key: "product_category", header: "Category" },
      { key: "balance", header: "Balance" },
      { key: "status", header: "Status" },
    ],
  },
  {
    code: "loan-portfolio",
    title: "Loan portfolio",
    description: "Sanctioned, outstanding principal and interest by loan account.",
    path: "loans",
    fileName: "loan-portfolio.csv",
    columns: [
      { key: "account_no", header: "Loan account" },
      { key: "member_no", header: "Member no" },
      { key: "member_name", header: "Member" },
      { key: "loan_amount", header: "Sanctioned" },
      { key: "outstanding_principal", header: "Outstanding principal" },
      { key: "outstanding_interest", header: "Outstanding interest" },
      { key: "status", header: "Status" },
    ],
  },
  {
    code: "overdue-loans",
    title: "Overdue installments",
    description: "Past-due loan installments with member phone for follow-up.",
    path: "reports/overdue-loans",
    fileName: "overdue-loans.csv",
    columns: [
      { key: "account_no", header: "Loan account" },
      { key: "member_no", header: "Member no" },
      { key: "member_name", header: "Member" },
      { key: "phone", header: "Phone" },
      { key: "installment_no", header: "Installment" },
      { key: "due_date", header: "Due date" },
      { key: "total_due", header: "Total due" },
      { key: "paid_amount", header: "Paid" },
    ],
  },
  {
    code: "journal-register",
    title: "Journal register",
    description: "Posted journal vouchers with narration and debit/credit totals.",
    path: "accounting/journals",
    fileName: "journal-register.csv",
    columns: [
      { key: "journal_no", header: "Journal" },
      { key: "journal_date", header: "Date" },
      { key: "journal_type", header: "Type" },
      { key: "narration", header: "Narration" },
      { key: "total_debit", header: "Debit" },
      { key: "total_credit", header: "Credit" },
      { key: "status", header: "Status" },
    ],
  },
  {
    code: "trial-balance",
    title: "Trial balance",
    description: "Debit and credit totals by ledger account from posted journals.",
    path: "accounting/trial-balance",
    fileName: "trial-balance.csv",
    columns: [
      { key: "account_code", header: "Code" },
      { key: "name_en", header: "Account" },
      { key: "account_type", header: "Type" },
      { key: "total_debit", header: "Debit" },
      { key: "total_credit", header: "Credit" },
    ],
  },
  {
    code: "collections",
    title: "Daily collections",
    description: "Field collections by member, account, type and payment method.",
    path: "collections",
    fileName: "collections.csv",
    columns: [
      { key: "collection_date", header: "Date" },
      { key: "member_no", header: "Member no" },
      { key: "member_name", header: "Member" },
      { key: "account_no", header: "Account" },
      { key: "collection_type", header: "Type" },
      { key: "amount", header: "Amount" },
      { key: "payment_method", header: "Method" },
    ],
  },
  {
    code: "dps-register",
    title: "DPS register",
    description: "DPS accounts, installments, paid-to-date and next due dates.",
    path: "dps",
    fileName: "dps-register.csv",
    columns: [
      { key: "account_no", header: "DPS account" },
      { key: "member_no", header: "Member no" },
      { key: "member_name", header: "Member" },
      { key: "installment_amount", header: "Installment" },
      { key: "frequency", header: "Frequency" },
      { key: "total_paid", header: "Paid" },
      { key: "next_due_date", header: "Next due" },
      { key: "status", header: "Status" },
    ],
  },
  {
    code: "fdr-register",
    title: "FDR register",
    description: "FDR principals, rates, maturity dates and expected amounts.",
    path: "fdr",
    fileName: "fdr-register.csv",
    columns: [
      { key: "account_no", header: "FDR account" },
      { key: "member_no", header: "Member no" },
      { key: "member_name", header: "Member" },
      { key: "principal_amount", header: "Principal" },
      { key: "profit_rate", header: "Rate" },
      { key: "maturity_date", header: "Maturity" },
      { key: "expected_maturity_amount", header: "Expected" },
      { key: "status", header: "Status" },
    ],
  },
];

const ReportsPage = () => {
  const { showToast } = useUI();
  const { data: summary, loading } = useApiData("reports/summary");
  const { data: overdue, loading: overdueLoading, error: overdueError, reload: reloadOverdue } =
    useApiData("reports/overdue-loans", []);
  const [exporting, setExporting] = useState(null);

  const totalDeposits = useMemo(
    () => (summary?.deposits || []).reduce((total, row) => total + Number(row.total_balance || 0), 0),
    [summary],
  );

  const download = async (report) => {
    setExporting(report.code);
    try {
      const rows = await apiGet(report.path);
      const data = Array.isArray(rows) ? rows : rows?.data || [];
      if (!data.length) {
        showToast("Nothing to export", { detail: report.title, variant: "warning" });
        return;
      }
      downloadCsv(report.fileName, report.columns, data);
      showToast("Report exported", { detail: `${data.length} rows`, variant: "success" });
    } catch (err) {
      showToast("Export failed", { detail: err.message, variant: "danger" });
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Reports" }]} />

      <PageCard title="Reporting & financial closing" subtitle="Society position, overdue exposure and exportable registers">
        <div className="grid">
          <div className="col-span-3">
            <StatCard
              label="Active members"
              value={loading ? "—" : formatNumber(summary?.members?.total_members)}
              hint={`${formatNumber(summary?.members?.total_shares)} shares`}
              icon={<IconUsers size={16} />}
            />
          </div>
          <div className="col-span-3">
            <StatCard
              label="Member deposits"
              value={loading ? "—" : formatMoney(totalDeposits)}
              hint={`${(summary?.deposits || []).length} product categories`}
              icon={<IconFolder size={16} />}
              variant="success"
            />
          </div>
          <div className="col-span-3">
            <StatCard
              label="Active loans"
              value={loading ? "—" : formatNumber(summary?.loans?.active_loans)}
              hint={`Outstanding ${formatMoney(summary?.loans?.outstanding_principal)}`}
              icon={<IconCheck size={16} />}
              variant="warning"
            />
          </div>
          <div className="col-span-3">
            <StatCard
              label="Overdue installments"
              value={formatNumber(overdue?.length || 0)}
              hint="Past due and not fully paid"
              icon={<IconWarning size={16} />}
              variant={overdue?.length ? "danger" : "neutral"}
            />
          </div>
        </div>
      </PageCard>

      <PageCard
        title="Overdue loans"
        subtitle={`${overdue?.length || 0} installments past due`}
        actions={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reloadOverdue} />}
      >
        {overdueError ? (
          <EmptyState title="Could not load overdue report" description={overdueError} />
        ) : (
          <DataTable
            rows={overdue || []}
            loading={overdueLoading}
            striped
            searchable
            pageSize={10}
            columns={[
              { key: "account_no", header: "Loan account" },
              {
                key: "member_name",
                header: "Member",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{row.member_name}</span>
                    <span className="text-muted">{row.member_no} · {row.phone}</span>
                  </div>
                ),
              },
              { key: "installment_no", header: "Installment", align: "right" },
              { key: "due_date", header: "Due date", body: (row) => formatDate(row.due_date) },
              { key: "total_due", header: "Total due", align: "right", body: (row) => formatMoney(row.total_due) },
              { key: "paid_amount", header: "Paid", align: "right", body: (row) => formatMoney(row.paid_amount) },
              {
                key: "status",
                header: "Status",
                body: () => <Badge value="Overdue" variant={statusVariant("overdue")} size="sm" />,
              },
            ]}
            emptyTitle="No overdue installments"
            emptyDescription="Every loan installment is current."
          />
        )}
      </PageCard>

      <PageCard
        title="Report catalogue"
        subtitle="Code-driven reports; each export uses the same tenant-scoped API data"
      >
        <div className="grid">
          {REPORTS.map((report) => (
            <div className="col-span-4" key={report.code}>
              <PageCard
                title={report.title}
                subtitle={report.description}
                size="sm"
                footer={
                  <Button
                    label="Download CSV"
                    icon={<IconDownload size={14} />}
                    size="sm"
                    variant="neutral"
                    outlined
                    loading={exporting === report.code}
                    onClick={() => download(report)}
                  />
                }
              />
            </div>
          ))}
        </div>
      </PageCard>

      <PageCard title="Closing notes" subtitle="Financial-year close uses the same immutable journal ledger">
        <p className="text-muted">
          Close a year after all income, expense and adjustment journals are posted. The closing
          journal moves net surplus to retained earnings; member profit allocations are generated
          from the resulting profit period on the Profit distribution screen.
        </p>
      </PageCard>
    </div>
  );
};

export default ReportsPage;
