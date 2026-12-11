import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';
import config from '@/models/member-groups.json';

/** Groups table; clicking a row opens the collection matrix. */
export default function MemberGroupList({ rows, loading, onOpen, onEdit, onDelete }) {
  return (
    <DataTable
      columns={config.columns}
      rows={rows}
      loading={loading}
      emptyText="No member groups yet — create one and add its members"
      searchPlaceholder={config.searchPlaceholder}
      exportFileName="member-groups"
      onRowClick={onOpen}
      renderActions={(row) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="link-btn"
            icon={<IconEdit />}
            onClick={() => onEdit(row)}
          >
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
