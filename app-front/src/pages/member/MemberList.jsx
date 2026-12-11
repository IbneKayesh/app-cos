import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/members.json';

const FILTERS = config.filters || [];

/** Table view of the member list; data and actions come from MemberPage. */
export default function MemberList({ rows, loading, onEdit, onDelete }) {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({});

  const visibleRows = FILTERS.reduce(
    (current, filter) =>
      filters[filter.name]
        ? current.filter((row) => row[filter.name] === filters[filter.name])
        : current,
    rows,
  );

  return (
    <>
      {FILTERS.length > 0 && (
        <div className="table-filters">
          {FILTERS.map((filter) => (
            <Dropdown
              key={filter.name}
              className="input-auto"
              value={filters[filter.name] || ''}
              placeholder={`${filter.label}: All`}
              options={filter.options}
              onChange={(event) =>
                setFilters((current) => ({ ...current, [filter.name]: event.target.value }))
              }
            />
          ))}
        </div>
      )}

      <DataTable
        columns={config.columns}
        rows={visibleRows}
        loading={loading}
        emptyText="No members found"
        searchPlaceholder={config.searchPlaceholder}
        exportFileName="members"
        onRowClick={(row) => navigate(`/members/${row.id}`)}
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
