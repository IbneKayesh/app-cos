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

  const tbColumns = [
    { key: 'loan_no', label: 'Loan No' },
    { key: 'member_name', label: 'Member' },
    { key: 'principal_amount', label: 'Principal', type: 'money' },
    { key: 'profit_rate', label: 'Profit Rate %' },
    { key: 'total_installments', label: 'Installments' },
    { key: 'outstanding_principal', label: 'Outstanding', type: 'money' },
    { key: 'disbursement_date', label: 'Disbursed', type: 'date' },
    { key: 'status', label: 'Status', badge: true },
    {
      key: '#',
      label: 'Action',
      className: 'actions-col',
      sortable: false,
      body: (row) => (
        <>
          {row.status === 'Applied' && (
            <Button variant="link" size="sm" onClick={() => onApprove(row)}>
              Approve
            </Button>
          )}
          {row.status === 'Approved' && (
            <Button variant="link" size="sm" onClick={() => onAction('disburse', row)}>
              Disburse
            </Button>
          )}
          {row.status === 'Active' && (
            <Button variant="link" size="sm" onClick={() => onAction('collect', row)}>
              Collect
            </Button>
          )}
          {['Active', 'Closed'].includes(row.status) && (
            <Button variant="link" size="sm" onClick={() => onAction('penalty', row)}>
              Penalty
            </Button>
          )}
          {!pure(row) && (
            <Button variant="link" size="sm" onClick={() => onSchedule(row)}>
              Schedule
            </Button>
          )}
          <Button variant="link" size="sm" icon={<IconEdit />} onClick={() => onEdit(row)}>
            Edit
          </Button>
          {pure(row) && (
            <Button
              variant="link"
              size="sm"
              className="danger"
              icon={<IconTrash />}
              onClick={() => onDelete(row)}
            >
              Delete
            </Button>
          )}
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
        emptyText="No loans found"
        searchPlaceholder={"Search here..."}
        exportFileName="loans"
      />
    </>
  );
}
