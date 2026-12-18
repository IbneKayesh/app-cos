import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash, IconUser } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of the member list; data and actions come from MemberPage. */
export default function MemberList({
  rows,
  loading,
  onEdit,
  onDelete,
  onProfile,
}) {
  const tbColumns = [
    {
      key: "member_no",
      label: "Member No",
      body: (row) => <strong>{row.member_no}</strong>,
      footer: (rows) => `${rows.length} member(s)`,
    },
    { key: "member_name", label: "Name" },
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
            icon={<IconUser />}
            onClick={() => onProfile(row)}
          >
            Profile
          </Button>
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
