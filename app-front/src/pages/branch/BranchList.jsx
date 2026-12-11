import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import config from "@/models/branches.json";

/** Table view of the branch list; data and actions come from BranchPage. */
export default function BranchList({ rows, loading, onEdit, onDelete }) {
  const tbColumns = [
    { key: "society_name", label: "Society" },
    { key: "branch_code", label: "Code" },
    { key: "name_en", label: "Branch" },
    { key: "phone", label: "Phone" },
    { key: "opening_date", label: "Opened", type: "date" },
    { key: "status", label: "Status", badge: true },
  ];

  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No branches found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="branches"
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
