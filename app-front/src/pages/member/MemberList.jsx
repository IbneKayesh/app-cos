import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import config from "@/models/members.json";

/** Table view of the member list; data and actions come from MemberPage. */
export default function MemberList({ rows, loading, onEdit, onDelete }) {
    const tbColumns =  [
    { "key": "member_no", "label": "Member No" },
    { "key": "name_en", "label": "Name" },
    { "key": "member_group", "label": "Group" },
    { "key": "member_role", "label": "Role" },
    { "key": "branch_name", "label": "Branch" },
    { "key": "society_name", "label": "Society" },
    { "key": "phone", "label": "Phone" },
    { "key": "status", "label": "Status", "badge": true }
  ];
  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No members found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="members"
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
