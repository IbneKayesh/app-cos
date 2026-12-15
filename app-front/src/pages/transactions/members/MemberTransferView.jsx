import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import Modal from '@/components/Modal.jsx';
import { formatDate } from '@/lib/format.js';

const LINE_COLUMNS = [
  { key: 'line_no', label: 'Line' },
  { key: 'account_code', label: 'Code' },
  { key: 'account_name', label: 'Ledger' },
  { key: 'party_name', label: 'Sub Ledger' },
  { key: 'description', label: 'Note' },
  { key: 'debit', label: 'Debit', type: 'money', align: 'right' },
  { key: 'credit', label: 'Credit', type: 'money', align: 'right' },
];

/** Read-only member transfer voucher with its journal lines. */
export default function MemberTransferView({ entry, onClose }) {
  return (
    <Modal
      title={`${entry.journal_no} · Member Transfer`}
      label="Member transfer voucher"
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <dl className="detail-grid">
        <div>
          <dt>Date</dt>
          <dd>{formatDate(entry.journal_date)}</dd>
        </div>
        <div>
          <dt>Branch</dt>
          <dd>{entry.branch_name || '—'}</dd>
        </div>
        <div>
          <dt>Narration</dt>
          <dd>{entry.narration || '—'}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{entry.status || '—'}</dd>
        </div>
      </dl>

      <DataTable
        columns={LINE_COLUMNS}
        rows={entry.lines ?? []}
        loading={false}
        searchable={false}
        exportable={false}
        paginate={false}
        emptyText="No journal lines found"
      />
    </Modal>
  );
}
