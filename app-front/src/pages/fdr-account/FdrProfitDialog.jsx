import Button from '@/components/Button.jsx';
import Modal from '@/components/Modal.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';
import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';

/** Posts one FDR profit distribution to the member's linked savings account. */
export default function FdrProfitDialog({
  target,
  values,
  saving,
  onChange,
  onSubmit,
  onClose,
}) {
  return (
    <Modal
      title="Distribute FDR profit"
      label="Distribute FDR profit"
      onClose={onClose}
      onSubmit={onSubmit}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Posting...' : 'Distribute profit'}
          </Button>
        </>
      }
    >
      <p className="muted">
        {target.fdr_account_no} — {target.member_name} · Linked savings{' '}
        {target.savings_account_no || '—'}
      </p>
      <FormGrid>
        <FormColumn span={4}>
          <InputCalendar
            label="Date"
            required
            value={values.date ?? ''}
            onChange={(event) => onChange('date', event.target.value)}
          />
        </FormColumn>
        <FormColumn span={4}>
          <InputNumber
            label="Profit Amount"
            min="0"
            step="any"
            required
            value={values.amount ?? ''}
            onChange={(event) => onChange('amount', event.target.value)}
          />
        </FormColumn>
        <FormColumn span={12}>
          <InputText
            label="Narration"
            value={values.narration ?? ''}
            onChange={(event) => onChange('narration', event.target.value)}
          />
        </FormColumn>
      </FormGrid>
    </Modal>
  );
}
