import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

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
      emptyText="No employee accounts found"
      searchPlaceholder={"Search here..."}
      exportFileName="employee-accounts"
    />
  );
}
