import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/branches-coa.json';

const STATUS_FILTER = (config.filters || []).find((filter) => filter.name === 'status');

/** Table view of branch ledgers; data and actions come from the page. */
export default function BranchesCoaList({ rows, loading, onEdit, onDelete }) {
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
        emptyText="No branch ledgers found"
        searchPlaceholder={config.searchPlaceholder}
        exportFileName="branch-ledgers"
        renderActions={(row) => (
          <>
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
