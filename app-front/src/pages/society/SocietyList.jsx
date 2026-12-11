import Button from '@/components/Button.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import DataTable from '@/components/DataTable.jsx';
import config from '@/models/societies.json';

/** Table-only view of the society list; data and actions come from SocietyPage. */
export default function SocietyList({ rows, loading, onEdit, onDelete }) {
  return (
    <DataTable
      columns={config.columns}
      rows={rows}
      loading={loading}
      emptyText="No societies found"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="societies"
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
