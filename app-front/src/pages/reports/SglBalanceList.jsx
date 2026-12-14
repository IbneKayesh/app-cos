import Button from "@/components/Button.jsx";
import { IconEye, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import config from "@/models/parties.json";

/** Table view of parties (sub-ledgers). */
export default function SglBalanceList({ rows, loading }) {
  const tbColumns = [
    { key: "account_type", label: "Account" },
    { key: "chart_of_accounts_name", label: "Ledger" },
    { key: "sub_gl_name", label: "Sub Ledger" },
    { key: "debit_amt", label: "Dr", type: "number" },
    { key: "credit_amt", label: "Cr", type: "number" },
    { key: "balance_amt", label: "Balance", type: "number" },
  ];
  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No parties found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="parties"
    />
  );
}
