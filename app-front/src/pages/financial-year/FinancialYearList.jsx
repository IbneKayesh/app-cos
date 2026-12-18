import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconEdit, IconTrash, IconClose } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Table view of the financial years list; data and actions come from the page. */
export default function FinancialYearList({
  rows,
  loading,
  onEdit,
  onDelete,
  onClose,
}) {
  const tbColumns = [
    { key: "year_name", label: "Financial Year" },
    { key: "start_date", label: "Start Date", type: "date" },
    { key: "end_date", label: "End Date", type: "date" },
    { key: "is_current", label: "Current", type: "boolean" },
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
        emptyText="No financial years found"
        searchPlaceholder={"Search here..."}
        exportFileName="financial-years"
      />
    </>
  );
}
