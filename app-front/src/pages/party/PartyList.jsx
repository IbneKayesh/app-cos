import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import config from "@/models/parties.json";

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
  ];
  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No parties found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="parties"
      renderActions={(row) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="link-btn"
            icon={<IconEdit />}
            onClick={() => onEdit(row)}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="link-btn danger"
            icon={<IconTrash />}
            onClick={() => onDelete(row)}
          >
            Delete
          </Button>
        </>
      )}
    />
  );
}
