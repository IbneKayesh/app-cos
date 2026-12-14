import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table-only view of the society list; data and actions come from SocietyPage. */
export default function SocietyList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "society_code", label: "Code" },
    { key: "name_en", label: "Society" },
    { key: "registration_no", label: "Registration No" },
    { key: "email", label: "Email" },
    { key: "currency_code", label: "Currency" },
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
      emptyText="No societies found"
      searchPlaceholder={"Search here..."}
      exportFileName="societies"
    />
  );
}
