import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import { IconEdit, IconTrash } from '@/icons/index.jsx';

/** Groups table; clicking a row opens the collection matrix. */
export default function MemberGroupList({ rows, loading, onOpen, onEdit, onDelete }) {
  const tbColumns = [
    { key: 'group_no', label: 'Group No' },
    { key: 'group_name', label: 'Group' },
    { key: 'branch_name', label: 'Branch' },
    { key: 'share_value', label: 'Share', type: 'money', align: 'right' },
    { key: 'member_count', label: 'Members', align: 'right' },
    { key: 'member_limit', label: 'Members Needed', align: 'right' },
    { key: 'payout_amount', label: 'Monthly Payout', type: 'money', align: 'right' },
    { key: 'collected_months', label: 'Months Collected', align: 'right' },
    { key: 'status', label: 'Status', badge: true },
    {
      key: '#',
      label: 'Action',
      className: 'actions-col',
      sortable: false,
      body: (row) => (
        <>
          <Button
            variant="link"
            size="sm"
            icon={<IconEdit />}
            onClick={(event) => {
              event.stopPropagation();
              onEdit(row);
            }}
          >
            Edit
          </Button>
          <Button
            variant="link"
            size="sm"
            className="danger"
            icon={<IconTrash />}
            onClick={(event) => {
              event.stopPropagation();
              onDelete(row);
            }}
          >
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <DataTable
      columns={tbColumns}
      rows={rows}
      loading={loading}
      emptyText="No member groups yet — create one and add its members"
      searchPlaceholder={"Search here..."}
      exportFileName="member-groups"
      onRowClick={onOpen}
    />
  );
}
