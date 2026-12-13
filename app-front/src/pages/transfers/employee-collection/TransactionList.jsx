import DataTable from "@/components/DataTable.jsx";
import { IconEdit, IconEye } from "@/icons/index.jsx";
import Button from "@/components/Button.jsx";

/** Recent transactions for one product. */
export default function TransactionList({ rows, loading, onView }) {
  const tbColumns = [
    { key: "journal_date", label: "Date", type: "date" },
    { key: "journal_no", label: "Journal No" },
    { key: "narration", label: "Narration" },
    { key: "total_debit", label: "Amount", type: "money" },
    { key: "branch_name", label: "Branch" },
    { key: "status", label: "Status", badge: true },
  ];
  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText={`No transactions yet`}
      searchPlaceholder="Search journal no or narration..."
      exportFileName={`transactions`}
      renderActions={(row) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="link-btn"
            icon={<IconEye />}
            onClick={() => onView(row)}
          >
            View
          </Button>
        </>
      )}
    />
  );
}
