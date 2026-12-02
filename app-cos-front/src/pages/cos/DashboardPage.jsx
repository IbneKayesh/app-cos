import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import StatCard from "@/components/StatCard";
import DataTable from "@/components/DataTable";
import EmptyState from "@/components/EmptyState";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import { useApp } from "@/context/AppContext";
import { apiGet, apiRequest } from "@/utils/api";
import {
  formatDate,
  formatMoney,
  formatNumber,
  statusVariant,
  titleCase,
} from "@/lib/format";
import { IconCheck, IconFolder, IconUsers, IconWarning } from "@/icons";

const TRANSACTION_COLUMNS = [
  {
    key: "transaction_no",
    header: "Transaction",
    sortable: true,
    body: (row) => (
      <div className="stack stack-sm">
        <span style={{ fontWeight: "bold" }}>{row.transaction_no}</span>
        <span className="text-muted">{formatDate(row.transaction_date)}</span>
      </div>
    ),
  },
  {
    key: "member_name",
    header: "Member",
    body: (row) => row.member_name || "—",
  },
  {
    key: "transaction_type",
    header: "Type",
    body: (row) => titleCase(row.transaction_type),
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    body: (row) => formatMoney(row.amount),
  },
  {
    key: "status",
    header: "Status",
    body: (row) => (
      <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
    ),
  },
];

const PORTFOLIO_COLUMNS = [
  {
    key: "product_category",
    header: "Product",
    body: (row) => titleCase(row.product_category),
  },
  { key: "account_count", header: "Accounts", align: "right" },
  {
    key: "total_balance",
    header: "Balance",
    align: "right",
    body: (row) => formatMoney(row.total_balance),
  },
];

const OVERDUE_COLUMNS = [
  { key: "member_no", header: "Member" },
  {
    key: "member_name",
    header: "Name",
    body: (row) => (
      <div className="stack stack-sm">
        <span>{row.member_name}</span>
        <span className="text-muted">{row.account_no}</span>
      </div>
    ),
  },
  {
    key: "installment_no",
    header: "Installment",
    align: "right",
    body: (row) => `#${row.installment_no}`,
  },
  {
    key: "due_date",
    header: "Due",
    body: (row) => formatDate(row.due_date),
  },
  {
    key: "total_due",
    header: "Due amount",
    align: "right",
    body: (row) => formatMoney(row.total_due),
  },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { displayName, user } = useApp();
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiGet("reports/summary"),
      apiRequest("transactions?pageSize=5"),
      apiGet("reports/overdue-loans"),
    ])
      .then(([summaryData, transactionData, overdueData]) => {
        if (!active) return;
        setSummary(summaryData);
        setTransactions(transactionData?.data || []);
        setOverdue(overdueData || []);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const totalDeposits = useMemo(
    () =>
      (summary?.deposits || []).reduce(
        (total, row) => total + Number(row.total_balance || 0),
        0,
      ),
    [summary],
  );

  const societyName = user?.society?.name || "Your society";

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Dashboard" }]} />

      <PageCard
        title={`Welcome, ${displayName}`}
        subtitle={`${societyName} · consolidated position`}
        actions={
          <Button
            label="View transactions"
            size="sm"
            variant="primary"
            outlined
            onClick={() => navigate("/transactions")}
          />
        }
      >
        {error ? (
          <EmptyState
            title="Could not load the dashboard"
            description={error}
            action={<Button label="Retry" size="sm" onClick={() => window.location.reload()} />}
          />
        ) : (
          <div className="grid">
            <div className="col-span-3">
              <StatCard
                label="Active members"
                value={loading ? "—" : formatNumber(summary?.members?.total_members)}
                hint={`${formatNumber(summary?.members?.total_shares)} shares issued`}
                icon={<IconUsers size={16} />}
                variant="primary"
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
                value={loading ? "—" : formatNumber(overdue.length)}
                hint="Past due and not fully paid"
                icon={<IconWarning size={16} />}
                variant={overdue.length > 0 ? "danger" : "neutral"}
              />
            </div>
          </div>
        )}
      </PageCard>

      <div className="grid">
        <div className="col-span-6">
          <PageCard
            title="Deposit portfolio"
            subtitle="Balances derived from posted member ledger entries"
            actions={
              <Button
                label="Open accounts"
                size="sm"
                variant="help"
                text
                onClick={() => navigate("/accounts")}
              />
            }
          >
            <DataTable
              columns={PORTFOLIO_COLUMNS}
              rows={summary?.deposits || []}
              loading={loading}
              dense
              striped
              pagination={false}
              emptyTitle="No member accounts yet"
              emptyDescription="Open a savings account to start collecting deposits."
            />
          </PageCard>
        </div>

        <div className="col-span-6">
          <PageCard
            title="Overdue loans"
            subtitle={`${overdue.length} installment${overdue.length === 1 ? "" : "s"} past due`}
            actions={
              <Button
                label="Loan portfolio"
                size="sm"
                variant="help"
                text
                onClick={() => navigate("/loans")}
              />
            }
          >
            <DataTable
              columns={OVERDUE_COLUMNS}
              rows={overdue.slice(0, 5)}
              loading={loading}
              dense
              striped
              pagination={false}
              emptyTitle="No overdue installments"
              emptyDescription="Loans stay current when installments are collected on time."
            />
          </PageCard>
        </div>

        <div className="col-span-12">
          <PageCard
            title="Recent transactions"
            subtitle="Latest posted member money movements"
            actions={
              <Button
                label="View all"
                size="sm"
                variant="help"
                outlined
                onClick={() => navigate("/transactions")}
              />
            }
          >
            <DataTable
              columns={TRANSACTION_COLUMNS}
              rows={transactions}
              loading={loading}
              dense
              striped
              pagination={false}
              emptyTitle="No transactions yet"
              emptyDescription="Deposits, withdrawals and loan repayments will show up here."
            />
          </PageCard>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
