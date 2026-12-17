import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/fdr-accounts.json';

const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

/** Table view of FDR accounts; data and actions come from the page. */
export default function FdrAccountList({ rows, loading, onEdit, onDelete, onClose, onProfit }) {
  const [status, setStatus] = useState('');
  const closable = (row) =>
    ['active', 'inactive'].includes(String(row.status || '').toLowerCase());
  const visibleRows = status ? rows.filter((row) => row.status === status) : rows;

  const tbColumns = [
    { key: 'fdr_account_no', label: 'FDR No' },
    { key: 'member_name', label: 'Member' },
    { key: 'principal_amount', label: 'Principal', type: 'money' },
    { key: 'profit_rate', label: 'Profit Rate %' },
    { key: 'start_date', label: 'Start', type: 'date' },
    { key: 'maturity_date', label: 'Maturity', type: 'date' },
    { key: 'expected_maturity_amount', label: 'Maturity Value', type: 'money' },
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
          {String(row.status || '').toLowerCase() === 'active' && onProfit && (
            <Button variant="link" size="sm" onClick={() => onProfit(row)}>
              Profit
            </Button>
          )}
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
        emptyText="No FDR accounts found"
        searchPlaceholder={"Search here..."}
        exportFileName="fdr-accounts"
      />
    </>
  );
}
