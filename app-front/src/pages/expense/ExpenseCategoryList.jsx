import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import config from '@/models/expense-categories.json';

/** Table view of expense categories. */
export default function ExpenseCategoryList({ rows, loading, onEdit, onDelete }) {
  return (
    <DataTable
      columns={config.columns}
      rows={rows}
      loading={loading}
      emptyText="No expense categories found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="expense-categories"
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
  );
}
