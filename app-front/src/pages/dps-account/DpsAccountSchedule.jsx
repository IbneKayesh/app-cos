import { useState } from "react";
import Button from "@/components/Button.jsx";
import DataTable from "@/components/DataTable.jsx";
import { IconCheck } from "@/icons/index.jsx";

/** Installments belonging to one DPS account, opened from the account list. */
export default function DpsAccountSchedule({ rows, loading, onCollection }) {
  const totalDues = rows.reduce((a, b) => a + Number(b.due_amount), 0);
  const totalPaid = rows.reduce((a, b) => a + Number(b.paid_amount), 0);
  const totalPending = totalDues - totalPaid;
  const tbColumns = [
    { key: "installment_no", label: "#" },
    { key: "due_date", label: "Due Date", type: "date" },
    {
      key: "due_amount",
      label: "Due",
      type: "money",
      footer: (rows) => <strong>Dues: {totalDues}</strong>,
    },
    {
      key: "paid_amount",
      label: "Paid",
      type: "money",
      footer: (rows) => <strong>Paid: {totalPaid}</strong>,
    },
    {
      key: "paid_date",
      label: "Paid On",
      type: "date",
      footer: (rows) => <strong>Pending: {totalPending}</strong>,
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
