import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of parties (sub-ledgers). */
export default function PartyList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "source_type", label: "Source" },
    { key: "party_name", label: "Sub Ledger Party" },
    { key: "party_date", label: "Date", type: "date" },
    { key: "party_address", label: "Address" },
    { key: "chart_of_accounts_name", label: "Ledger Account" },
    { key: "branch_name", label: "Branch" },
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
