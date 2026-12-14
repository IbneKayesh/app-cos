import { useState } from 'react';
import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import config from '@/models/chart-of-accounts.json';

const TYPE_FILTER = (config.filters || []).find((filter) => filter.name === 'account_type');

/** Orders accounts parent-first and adds a display label with indentation. */
function buildTree(rows) {
  const byParent = new Map();
  const ids = new Set(rows.map((row) => row.id));

  for (const row of rows) {
    const parent = row.parent_id && ids.has(row.parent_id) ? row.parent_id : null;
    if (!byParent.has(parent)) byParent.set(parent, []);
    byParent.get(parent).push(row);
  }

  const ordered = [];
  const visit = (parentId, depth) => {
    const children = (byParent.get(parentId) || []).sort((a, b) =>
      String(a.account_code).localeCompare(String(b.account_code), undefined, {
        numeric: true,
      }),
    );
    for (const child of children) {
      ordered.push({
        ...child,
        display_name: `${'— '.repeat(depth)}${child.name_en ?? ''}`,
      });
      visit(child.id, depth + 1);
    }
  };

  visit(null, 0);
  return ordered;
}

const COLUMNS = [
  { key: 'account_code', label: 'Code' },
  { key: 'display_name', label: 'Account' },
  { key: 'account_type', label: 'Type' },
  { key: 'normal_balance', label: 'Normal Balance' },
  { key: 'status', label: 'Status', badge: true },
];

/** Table view of the chart of accounts; data and actions come from the page. */
export default function ChartOfAccountList({ rows, loading, onEdit, onDelete }) {
  const [accountType, setAccountType] = useState('');
  const filtered = accountType
    ? rows.filter((row) => row.account_type === accountType)
    : rows;
  const visibleRows = buildTree(filtered);

  return (
    <>
      {TYPE_FILTER && (
        <div className="table-filters">
          <Dropdown
            className="input-auto"
            value={accountType}
            placeholder={`${TYPE_FILTER.label}: All`}
            options={TYPE_FILTER.options}
            onChange={(event) => setAccountType(event.target.value)}
          />
        </div>
      )}

      <DataTable
        columns={[
          ...COLUMNS,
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
        ]}
        rows={visibleRows}
        loading={loading}
        emptyText="No ledger accounts found"
        searchPlaceholder={"Search here..."}
        exportFileName="chart-of-accounts"
      />
    </>
  );
}
