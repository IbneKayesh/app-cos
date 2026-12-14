import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconCalendar, IconEdit, IconTrash } from "@/icons/index.jsx";
import DataTable from "@/components/DataTable.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import config from "@/models/dps-accounts.json";

/** Table view of the DPS accounts list; data and actions come from the page. */
export default function DpsAccountList({
  rows,
  loading,
  onEdit,
  onDelete,
  onSchedules,
}) {
  const tbColumns = [
    { "key": "dps_account_no", "label": "Account No" },
    { "key": "member_name", "label": "Member" },
    { "key": "installment_amount", "label": "Installment", "type": "money" },
    { "key": "frequency", "label": "Frequency" },
    { "key": "maturity_date", "label": "Maturity", "type": "date" },
    {
      "key": "expected_maturity_amount",
      "label": "Expected Maturity",
      "type": "money"
    },
    { "key": "status", "label": "Status", "badge": true }
  ];

  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No DPS accounts found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="dps-accounts"
      renderActions={(row) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="link-btn"
            icon={<IconCalendar />}
            onClick={() => onSchedules(row)}
          >
            Schedules
          </Button>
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
