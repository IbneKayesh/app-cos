import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/loans.json';

const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

/** Table view of loans; data and actions come from the page. */
export default function LoanList({
  rows,
  loading,
  onEdit,
  onDelete,
  onApprove,
  onAction,
  onSchedule,
}) {
  const [status, setStatus] = useState('');
  const visibleRows = status ? rows.filter((row) => row.status === status) : rows;

  const pure = (row) => ['Applied', 'Approved'].includes(row.status);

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
        emptyText="No loans found"
        searchPlaceholder={config.searchPlaceholder}
        exportFileName="loans"
        renderActions={(row) => (
          <>
            {row.status === 'Applied' && (
              <Button variant="ghost" size="sm" className="link-btn" onClick={() => onApprove(row)}>
                Approve
              </Button>
            )}
            {row.status === 'Approved' && (
              <Button variant="ghost" size="sm" className="link-btn" onClick={() => onAction('disburse', row)}>
                Disburse
              </Button>
            )}
            {row.status === 'Active' && (
              <Button variant="ghost" size="sm" className="link-btn" onClick={() => onAction('collect', row)}>
                Collect
              </Button>
            )}
            {['Active', 'Closed'].includes(row.status) && (
              <Button variant="ghost" size="sm" className="link-btn" onClick={() => onAction('penalty', row)}>
                Penalty
              </Button>
            )}
            {!pure(row) && (
              <Button variant="ghost" size="sm" className="link-btn" onClick={() => onSchedule(row)}>
                Schedule
              </Button>
            )}
            <Button variant="ghost" size="sm" className="link-btn" icon={<IconEdit />} onClick={() => onEdit(row)}>
              Edit
            </Button>
            {pure(row) && (
              <Button
                variant="ghost"
                size="sm"
                className="link-btn danger"
                icon={<IconTrash />}
                onClick={() => onDelete(row)}
              >
                Delete
              </Button>
            )}
          </>
        )}
      />
    </>
  );
}
