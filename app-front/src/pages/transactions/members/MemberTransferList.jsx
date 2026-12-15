import DataTable from '@/components/DataTable.jsx';

const COLUMNS = [
  { key: 'journal_no', label: 'Voucher' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Amount', type: 'money', align: 'right' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'status', label: 'Status', badge: true },
];

/** List of member-to-member savings transfer vouchers. */
export default function MemberTransferList({ rows, loading, onRowClick }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      loading={loading}
      emptyText="No member transfers found"
      searchPlaceholder="Search voucher or narration..."
      exportFileName="member-transfers"
      onRowClick={onRowClick}
    />
  );
}
