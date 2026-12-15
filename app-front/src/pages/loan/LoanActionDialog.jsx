import Button from '@/components/Button.jsx';
import Modal from '@/components/Modal.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';
import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';

const TITLES = {
  disburse: 'Disburse loan',
  collect: 'Collect loan payment',
  penalty: 'Charge penalty',
};

/** Posts one loan lifecycle action against the selected loan. */
export default function LoanActionDialog({
  action,
  values,
  cashAccounts,
  saving,
  onChange,
  onSubmit,
  onClose,
}) {
  const { type, row } = action;
  const title = TITLES[type] || 'Loan action';

  return (
    <Modal
      title={title}
      label={title}
      onClose={onClose}
      onSubmit={onSubmit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Posting...' : title}
          </Button>
        </>
      }
    >
      <p className="muted">
        {row.loan_account_no} — {row.member_name} · Principal {row.principal_amount} · Outstanding{' '}
        {row.outstanding_principal}
      </p>

      <FormGrid>
        {type !== 'penalty' && (
          <FormColumn span={6}>
            <InputCalendar
              label="Date"
              required
              value={values.date ?? ''}
              onChange={(event) => onChange('date', event.target.value)}
            />
          </FormColumn>
        )}

        {type === 'penalty' && (
          <FormColumn span={6}>
            <InputCalendar
              label="Penalty Date"
              required
              value={values.penalty_date ?? ''}
              onChange={(event) => onChange('penalty_date', event.target.value)}
            />
          </FormColumn>
        )}

        {type !== 'penalty' && (
          <FormColumn span={6}>
            <Dropdown
              label="Cash / Bank Ledger"
              required
              options={cashAccounts}
              value={values.cash_account_id ?? ''}
              onChange={(event) => onChange('cash_account_id', event.target.value)}
            />
          </FormColumn>
        )}

        {type !== 'disburse' && (
          <FormColumn span={6}>
            <InputNumber
              label={type === 'penalty' ? 'Penalty Amount' : 'Payment Amount'}
              min="0"
              step="any"
              required
              value={values.amount ?? ''}
              onChange={(event) => onChange('amount', event.target.value)}
            />
          </FormColumn>
        )}

        {type === 'disburse' && (
          <FormColumn span={12}>
            <InputText
              label="Narration"
              value={values.narration ?? ''}
              onChange={(event) => onChange('narration', event.target.value)}
            />
          </FormColumn>
        )}

        {type === 'collect' && (
          <FormColumn span={6}>
            <InputText
              label="Narration"
              value={values.narration ?? ''}
              onChange={(event) => onChange('narration', event.target.value)}
            />
          </FormColumn>
        )}

        {type === 'penalty' && (
          <FormColumn span={6}>
            <InputText
              label="Reason"
              value={values.reason ?? ''}
              onChange={(event) => onChange('reason', event.target.value)}
            />
          </FormColumn>
        )}
      </FormGrid>
    </Modal>
  );
}
