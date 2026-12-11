import DataTable from '@/components/DataTable.jsx';

const LIST_COLUMNS = [
  { key: 'journal_no', label: 'Journal No' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'journal_type', label: 'Type' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Debit', type: 'money', align: 'right' },
  { key: 'status', label: 'Status', badge: true },
];

/** Table view of journal entries; data and click handler come from JournalPage. */
export default function JournalList({ rows, loading, onRowClick }) {
  return (
    <DataTable
      columns={LIST_COLUMNS}
      rows={rows}
      loading={loading}
      emptyText="No journal entries found"
      searchPlaceholder="Search journal no or narration..."
      exportFileName="journals"
      onRowClick={onRowClick}
    />
  );
}
