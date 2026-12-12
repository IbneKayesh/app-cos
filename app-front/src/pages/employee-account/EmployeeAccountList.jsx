import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import config from "@/models/savings-accounts.json";

/** Table view of savings accounts; data and actions come from the page. */
export default function EmployeeAccountList({
  rows,
  loading,
  onEdit,
  onDelete,
}) {
  const tbColumns = [
    { key: "employee_account_no", label: "Account No" },
    { key: "opening_date", label: "Open Date" },
    { key: "closing_date", label: "Close Date" },
    { key: "society_name", label: "Society" },
    { key: "branch_name", label: "Branch" },
    { key: "member_name", label: "Member" },
    { key: "product_name", label: "Product" },
    { key: "chart_of_accounts_name", label: "Chart of Account" },
    { key: "status", label: "Status", badge: true },
  ];

  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No employee accounts found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="employee-accounts"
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
