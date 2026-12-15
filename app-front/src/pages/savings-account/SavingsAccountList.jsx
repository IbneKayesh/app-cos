import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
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
    { key: "savings_account_no", label: "Account No" },
    { key: "member_name", label: "Member" },
    { key: "opening_deposit", label: "Opening Deposit", type: "money" },
    { key: "balance", label: "Balance", type: "money" },
    { key: "minimum_balance", label: "Min. Balance", type: "money" },
    { key: "profit_rate", label: "Profit Rate %" },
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
          {closable(row) && (
            <Button variant="link" size="sm" onClick={() => onClose(row)}>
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
