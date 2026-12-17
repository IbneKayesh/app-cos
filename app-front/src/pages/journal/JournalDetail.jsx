import Button from '@/components/Button.jsx';
import DataTable from '@/components/DataTable.jsx';
import Modal from '@/components/Modal.jsx';
import { formatDate, formatMoney } from '@/lib/format.js';

const LINE_COLUMNS = [
  { key: 'line_no', label: '#' },
  { key: 'account', label: 'Account' },
  { key: 'party_name', label: 'Party' },
  { key: 'description', label: 'Description' },
  { key: 'debit', label: 'Debit', type: 'money', align: 'right' },
  { key: 'credit', label: 'Credit', type: 'money', align: 'right' },
];

/** Read-only journal entry with its debit/credit lines. */
export default function JournalDetail({ journal }) {
  const { detail, lineRows, closeDetail, handleReverseDetail } = journal;

  return (
    <Modal
      title={detail.journal_no}
      label="Journal details"
      size="lg"
      onClose={closeDetail}
      footer={
        <>
          {detail.status === 'Active' && (
            <Button variant="danger" onClick={handleReverseDetail} disabled={journal.isBusy}>
              Reverse
            </Button>
          )}
          <Button variant="secondary" onClick={closeDetail}>
            Close
          </Button>
        </>
      }
    >
      <dl className="detail-grid">
        <div>
          <dt>Date</dt>
          <dd>{formatDate(detail.journal_date)}</dd>
        </div>
        <div>
          <dt>Type</dt>
          <dd>{detail.journal_type}</dd>
        </div>
        <div>
          <dt>Branch</dt>
          <dd>{detail.branch_name || '—'}</dd>
        </div>
        <div>
          <dt>Period</dt>
          <dd>{detail.period_name || '—'}</dd>
        </div>
        <div className="detail-wide">
          <dt>Narration</dt>
          <dd>{detail.narration}</dd>
        </div>
      </dl>

      <DataTable
        columns={LINE_COLUMNS}
        rows={lineRows}
        emptyText="This entry has no lines"
        searchable={false}
        exportable={false}
        paginate={false}
        footer={
          <tr>
            <td colSpan={4}>Total</td>
            <td className="align-right">{formatMoney(detail.total_debit)}</td>
            <td className="align-right">{formatMoney(detail.total_credit)}</td>
          </tr>
        }
      />
    </Modal>
  );
}
