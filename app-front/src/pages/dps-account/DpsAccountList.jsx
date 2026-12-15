import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconCalendar, IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import Dropdown from "@/components/Dropdown.jsx";

/** Table view of the DPS accounts list; data and actions come from the page. */
export default function DpsAccountList({
  rows,
  loading,
  onEdit,
  onDelete,
  onSchedules,
  onClose,
}) {
  const closable = (row) =>
    ["active", "inactive"].includes(String(row.status || "").toLowerCase());

  const tbColumns = [
    { key: "dps_account_no", label: "Account No" },
    { key: "member_name", label: "Member" },
    { key: "installment_amount", label: "Installment", type: "money" },
    { key: "frequency", label: "Frequency" },
    { key: "maturity_date", label: "Maturity", type: "date" },
    {
      key: "expected_maturity_amount",
      label: "Expected Maturity",
      type: "money",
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
            icon={<IconCalendar />}
            onClick={() => onSchedules(row)}
          >
            Schedules
          </Button>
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
      emptyText="No DPS accounts found"
      searchPlaceholder={"Search here..."}
      exportFileName="dps-accounts"
    />
  );
}
