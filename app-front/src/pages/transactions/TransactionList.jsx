import DataTable from '@/components/DataTable.jsx';

const COLUMNS = [
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'journal_no', label: 'Journal No' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Amount', type: 'money' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'status', label: 'Status', badge: true },
];

/** Recent transactions for one product. */
export default function TransactionList({ rows, loading, label }) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={rows}
      loading={loading}
      emptyText={`No ${label.toLowerCase()} transactions yet`}
      searchPlaceholder="Search journal no or narration..."
      exportFileName={`${label.toLowerCase()}-transactions`}
    />
  );
}
