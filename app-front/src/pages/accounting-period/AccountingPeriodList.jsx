import { useMemo, useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash, IconClose } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of the accounting periods list; data comes from the page. */
export default function AccountingPeriodList({
  rows,
  loading,
  onEdit,
  onDelete,
  onClose,
}) {
  const tbColumns = [
    { key: "period_name", label: "Period" },
    { key: "financial_year_name", label: "Financial Year" },
    { key: "start_date", label: "Start Date", type: "date" },
    { key: "end_date", label: "End Date", type: "date" },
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
          {row.status !== "Closed" && onClose && (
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
    <>
      <DataTable
        columns={tbColumns}
        rows={rows}
        loading={loading}
        emptyText="No accounting periods found"
        searchPlaceholder={"Search here..."}
        exportFileName="accounting-periods"
      />
    </>
  );
}
