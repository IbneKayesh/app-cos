import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconClose, IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of savings accounts; data and actions come from the page. */
export default function SavingsAccountList({
  rows,
  loading,
  onEdit,
  onDelete,
  onClose,
}) {
  const closable = (row) =>
    ["active", "inactive"].includes(String(row.status || "").toLowerCase());

  const tbColumns = [
    {
      key: "account_no",
      label: "Account",
      body: (row) => (
        <>
          {row.account_no} - {row.account_name} - {row.bank_name}
        </>
      ),
    },
    { key: "minimum_balance", label: "Min. Balance", type: "money" },
    {
      key: "member_no",
      label: "Member",
      body: (row) => (
        <>
          {row.member_no} - {row.member_name}
        </>
      ),
    },
    {
      key: "chart_account_no",
      label: "Chart",
      body: (row) => (
        <>
          {row.chart_account_no} - {row.chart_account_name}
        </>
      ),
    },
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
          {closable(row) && (
            <Button
              variant="link"
              size="sm"
              icon={<IconClose />}
              onClick={() => onClose(row)}
            >
              Close
            </Button>
          )}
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
      emptyText="No savings accounts found"
      searchPlaceholder={"Search here..."}
      exportFileName="savings-accounts"
    />
  );
}
