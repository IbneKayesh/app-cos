import Button from '@/components/Button.jsx';
import Modal from '@/components/Modal.jsx';
import { formatDate, formatMoney, statusClass } from '@/lib/format.js';

/** Lists the installment plan generated when a loan was disbursed. */
export default function LoanScheduleDialog({ loan, schedules, loading, onClose }) {
  return (
    <Modal
      title={`Installments — ${loan.loan_account_no}`}
      label="Loan installments"
      size="lg"
      onClose={onClose}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Due date</th>
              <th className="align-right">Principal</th>
              <th className="align-right">Profit</th>
              <th className="align-right">Total</th>
              <th className="align-right">Paid</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={7} className="empty">
                  Loading installments...
                </td>
              </tr>
            )}
            {!loading && schedules.length === 0 && (
              <tr>
                <td colSpan={7} className="empty">
                  No installments until the loan is disbursed.
                </td>
              </tr>
            )}
            {!loading &&
              schedules.map((row) => (
                <tr key={row.id}>
                  <td>{row.installment_no}</td>
                  <td>{formatDate(row.due_date)}</td>
                  <td className="align-right">{formatMoney(row.principal_due)}</td>
                  <td className="align-right">{formatMoney(row.profit_due)}</td>
                  <td className="align-right">{formatMoney(row.total_due)}</td>
                  <td className="align-right">
                    {formatMoney(Number(row.principal_paid) + Number(row.profit_paid))}
                  </td>
                  <td>
                    <span className={statusClass(row.status)}>{row.status}</span>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
