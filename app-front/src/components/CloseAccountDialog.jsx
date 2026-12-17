import Button from '@/components/Button.jsx';
import Modal from '@/components/Modal.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';
import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';

const CLOSURE_TYPES = [
  { value: 'Mature', label: 'Mature' },
  { value: 'Premature', label: 'Pre-Mature' },
];

/** Dialog that collects closing date, cash/bank ledger and optional type. */
export default function CloseAccountDialog({
  title,
  details = [],
  values,
  cashAccounts,
  linkedSavings,
  allowPenalty = false,
  showType = false,
  saving,
  onChange,
  onSubmit,
  onClose,
}) {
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
            {saving ? 'Closing...' : 'Close account'}
          </Button>
        </>
      }
    >
      {details.length > 0 && (
        <dl className="detail-grid">
          {details.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value ?? '—'}</dd>
            </div>
          ))}
        </dl>
      )}

      <FormGrid>
        <FormColumn span={showType ? 4 : 6}>
          <InputCalendar
            label="Closing Date"
            required
            value={values.closing_date ?? ''}
            onChange={(event) => onChange('closing_date', event.target.value)}
          />
        </FormColumn>

        {showType && (
          <FormColumn span={4}>
            <Dropdown
              label="Closing Type"
              required
              options={CLOSURE_TYPES}
              value={values.closure_type ?? ''}
              onChange={(event) => onChange('closure_type', event.target.value)}
            />
          </FormColumn>
        )}

        {allowPenalty && values.closure_type === 'Premature' && (
          <FormColumn span={4}>
            <InputNumber
              label="Premature Penalty"
              min="0"
              step="any"
              value={values.penalty_amount ?? ''}
              onChange={(event) => onChange('penalty_amount', event.target.value)}
            />
          </FormColumn>
        )}

        <FormColumn span={showType ? 4 : 6}>
          <InputText
            label="Narration"
            value={values.narration ?? ''}
            onChange={(event) => onChange('narration', event.target.value)}
          />
        </FormColumn>

        <FormColumn span={12}>
          {linkedSavings ? (
            <InputText
              label="Linked Savings Account"
              value={linkedSavings}
              disabled
            />
          ) : (
            <Dropdown
              label="Cash / Bank Ledger"
              required
              options={cashAccounts}
              value={values.cash_account_id ?? ''}
              onChange={(event) => onChange('cash_account_id', event.target.value)}
            />
          )}
        </FormColumn>
      </FormGrid>
    </Modal>
  );
}
