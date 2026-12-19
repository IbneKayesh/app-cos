import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of parties (sub-ledgers). */
export default function PartyList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "source_type", label: "Source" },
    { key: "party_name", label: "Sub Ledger" },
    { key: "party_date", label: "Date", type: "date" },
    { key: "party_address", label: "Address" },
    { key: "current_balance", label: "Current Balance" },
    { key: "account_name", label: "Account" },
    { key: "chart_account_name", label: "Chart" },
    { key: "status", label: "Status", badge: true },
    {
      key: "#",
      label: "Action",
      className: "actions-col",
      sortable: false,
      body: (row) => (
        <>
          <Button
            variant="link"
            size="sm"
            icon={<IconEdit />}
            onClick={() => onEdit(row)}
          >
            Edit
          </Button>
          <Button
            variant="link"
            size="sm"
            className="danger"
            icon={<IconTrash />}
            onClick={() => onDelete(row)}
          >
            Delete
          </Button>
        </>
      ),
    },
  ];
  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No parties found"
      searchPlaceholder={"Search here..."}
      exportFileName="parties"
    />
  );
}
