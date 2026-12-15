import Button from "@/components/Button.jsx";
import DataTable from "@/components/DataTable.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import StatCard from "@/components/StatCard.jsx";
import {
  IconChart,
  IconCheck,
  IconDownload,
  IconEdit,
  IconInfo,
  IconMoney,
  IconPlus,
  IconTrash,
  IconUsers,
  IconWarning,
} from "@/icons/index.jsx";

/** Table view of parties (sub-ledgers). */
export default function SglBalanceList({ rows, loading }) {
  const totalAssets = rows
    .filter((item) => item.account_type === "ASSET")
    .reduce(
      (sum, item) =>
        sum + (Number(item.debit_amt) || 0) - (Number(item.credit_amt) || 0),
      0,
    );
  const totalLiability = rows
    .filter((item) => item.account_type === "LIABILITY")
    .reduce(
      (sum, item) =>
        sum + (Number(item.debit_amt) || 0) - (Number(item.credit_amt) || 0),
      0,
    );

  const diffAmt = rows.reduce((a, b) => a + Number(b.balance_amt), 0);
  const tbColumns = [
    { key: "account_type", label: "Account" },
    { key: "chart_of_accounts_name", label: "Ledger" },
    { key: "sub_gl_name", label: "Sub Ledger" },
    { key: "debit_amt", label: "Dr", type: "number" },
    { key: "credit_amt", label: "Cr", type: "number" },
    {
      key: "balance_amt",
      label: "Balance",
      type: "number",
      footer: (rows) => <strong>Diff: {diffAmt}</strong>,
    },
  ];
  return (
    <PageCard title="Report Summary">
      <PageCardBody>
        <div className="dash-stats">
          <StatCard
            label="Total assets"
            value={"" + totalAssets}
            icon={<IconMoney />}
            //change={0}
            hint="Assets summary"
          />
          <StatCard
            label="Total liabilites"
            value={"" + (0 - totalLiability)}
            icon={<IconWarning />}
            tone="info"
            //change={2.8}
            hint="Liability summary"
          />
          {/* <StatCard
            label="Loan outstanding"
            value={3120000}
            icon={<IconChart />}
            tone="warning"
            change={-1.5}
            hint="vs last month"
          /> */}
          <StatCard
            label="Difference"
            value={"" + diffAmt}
            icon={<IconCheck />}
            tone="success"
            //change={6.1}
            hint="Difference"
          />
        </div>
      </PageCardBody>
      <DataTable
        columns={tbColumns}
        rows={rows}
        loading={loading}
        emptyText="No parties found"
        searchPlaceholder={"Search here..."}
        exportFileName="parties"
      />
    </PageCard>
  );
}
