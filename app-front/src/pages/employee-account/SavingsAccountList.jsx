import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import config from "@/models/savings-accounts.json";

/** Table view of savings accounts; data and actions come from the page. */
export default function SavingsAccountList({
  rows,
  loading,
  onEdit,
  onDelete,
}) {
  const tbColumns = [
    { key: "savings_account_no", label: "Account No" },
    { key: "member_name", label: "Member" },
    { key: "opening_deposit", label: "Opening Deposit", type: "money" },
    { key: "minimum_balance", label: "Min. Balance", type: "money" },
    { key: "profit_rate", label: "Profit Rate %" },
    { key: "branch_name", label: "Branch" },
    { key: "status", label: "Status", badge: true },
  ];

  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No savings accounts found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="savings-accounts"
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
