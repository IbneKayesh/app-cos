import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconCalendar, IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/dps-accounts.json';

const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

/** Table view of the DPS accounts list; data and actions come from the page. */
export default function DpsAccountList({ rows, loading, onEdit, onDelete, onSchedules }) {
  const [status, setStatus] = useState('');
  const visibleRows = status ? rows.filter((row) => row.status === status) : rows;

  return (
    <>
      {STATUS_FILTER && (
        <div className="table-filters">
          <Dropdown
            className="input-auto"
            value={status}
            placeholder={`${STATUS_FILTER.label}: All`}
            options={STATUS_FILTER.options}
            onChange={(event) => setStatus(event.target.value)}
          />
        </div>
      )}

      <DataTable
        columns={config.columns}
        rows={visibleRows}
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
            <Button variant="ghost" size="sm" className="link-btn" icon={<IconEdit />} onClick={() => onEdit(row)}>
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
    </>
  );
}
