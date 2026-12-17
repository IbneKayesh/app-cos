import { useMemo, useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/accounting-periods.json';

const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

/** Table view of the accounting periods list; data comes from the page. */
export default function AccountingPeriodList({ rows, loading, onEdit, onDelete, onClose }) {
  const [status, setStatus] = useState('');
  const [yearId, setYearId] = useState('');

  const yearOptions = useMemo(() => {
    const seen = new Map();
    for (const row of rows) {
      if (row.financial_year_id && !seen.has(row.financial_year_id)) {
        seen.set(row.financial_year_id, row.financial_year_name);
      }
    }
    return [...seen].map(([value, label]) => ({ value, label: label || 'Unknown' }));
  }, [rows]);

  const visibleRows = rows.filter(
    (row) =>
      (!status || row.status === status) &&
      (!yearId || row.financial_year_id === yearId),
  );

  const tbColumns = [
    { key: 'period_name', label: 'Period' },
    { key: 'financial_year_name', label: 'Financial Year' },
    { key: 'start_date', label: 'Start Date', type: 'date' },
    { key: 'end_date', label: 'End Date', type: 'date' },
    { key: 'status', label: 'Status', badge: true },
    {
      key: '#',
      label: 'Action',
      className: 'actions-col',
      sortable: false,
      body: (row) => (
        <>
          <Button variant="link" size="sm" icon={<IconEdit />} onClick={() => onEdit(row)}>
            Edit
          </Button>
          {row.status !== 'Closed' && onClose && (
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
    <>
      <div className="table-filters">
        {STATUS_FILTER && (
          <Dropdown
            className="input-auto"
            value={status}
            placeholder={`${STATUS_FILTER.label}: All`}
            options={STATUS_FILTER.options}
            onChange={(event) => setStatus(event.target.value)}
          />
        )}
        {yearOptions.length > 0 && (
          <Dropdown
            className="input-auto"
            value={yearId}
            placeholder="Financial Year: All"
            options={yearOptions}
            onChange={(event) => setYearId(event.target.value)}
          />
        )}
      </div>

      <DataTable
        columns={tbColumns}
        rows={visibleRows}
        loading={loading}
        emptyText="No accounting periods found"
        searchPlaceholder={"Search here..."}
        exportFileName="accounting-periods"
      />
    </>
  );
}
