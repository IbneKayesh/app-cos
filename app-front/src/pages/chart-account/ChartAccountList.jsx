import Button from "@/components/Button.jsx";
import DataTable from "@/components/DataTable.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";

/** Table view of the branch list; data and actions come from BranchPage. */
export default function ChartAccountList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "chart_account_no", label: "No" },
    { key: "chart_account_name", label: "Name" },
    { key: "account_type", label: "Type" },
    { key: "normal_balance", label: "Normal Balance" },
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
      emptyText="No data found"
      exportFileName="export-data"
    />
  );
}
