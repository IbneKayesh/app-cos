import { useState } from "react";
import Button from "@/components/Button.jsx";
import DataTable from "@/components/DataTable.jsx";
import { IconCheck } from "@/icons/index.jsx";

/** Installments belonging to one DPS account, opened from the account list. */
export default function DpsAccountSchedule({ rows, loading, onCollection }) {
  const tbColumns = [
    { key: "installment_no", label: "#" },
    { key: "due_date", label: "Due Date", type: "date" },
    { key: "due_amount", label: "Due", type: "money" },
    { key: "paid_amount", label: "Paid", type: "money" },
    { key: "paid_date", label: "Paid On", type: "date" },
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
            icon={<IconCheck />}
            onClick={() => onCollection(row)}
          >
            Collection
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
      emptyText="This DPS account has no installments"
      searchPlaceholder="Search installments..."
      pageSize={100}
      exportFileName={`dps-schedule`}
    />
  );
}
