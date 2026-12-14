import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/financial-years.json';

const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

/** Table view of the financial years list; data and actions come from the page. */
export default function FinancialYearList({ rows, loading, onEdit, onDelete }) {
  const [status, setStatus] = useState('');
  const visibleRows = status ? rows.filter((row) => row.status === status) : rows;

  const tbColumns = [
    { key: 'year_name', label: 'Financial Year' },
    { key: 'start_date', label: 'Start Date', type: 'date' },
    { key: 'end_date', label: 'End Date', type: 'date' },
    { key: 'is_current', label: 'Current', type: 'boolean' },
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
        columns={tbColumns}
        rows={visibleRows}
        loading={loading}
        emptyText="No financial years found"
        searchPlaceholder={"Search here..."}
        exportFileName="financial-years"
      />
    </>
  );
}
