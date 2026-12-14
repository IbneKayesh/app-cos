import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of the branch list; data and actions come from BranchPage. */
export default function BranchList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "society_name", label: "Society" },
    { key: "branch_code", label: "Code" },
    { key: "name_en", label: "Branch" },
    { key: "phone", label: "Phone" },
    { key: "opening_date", label: "Opened", type: "date" },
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
      emptyText="No branches found"
      searchPlaceholder={"Search here..."}
      exportFileName="branches"
    />
  );
}
