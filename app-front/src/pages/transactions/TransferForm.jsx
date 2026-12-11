import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';
import { TRANSFER_TYPES } from '@/hooks/useTransfer.js';

const TYPE_OPTIONS = TRANSFER_TYPES.map(({ value, label }) => ({ value, label }));

/** From/to product transfer form. */
export default function TransferForm({ values, onChange, accountsFor }) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <Dropdown
          label="From Product"
          required
          options={TYPE_OPTIONS}
          value={values.from_type ?? ''}
          onChange={(event) => onChange('from_type', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="From Account"
          required
          options={accountsFor(values.from_type)}
          value={values.from_account_id ?? ''}
          onChange={(event) => onChange('from_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="To Product"
          required
          options={TYPE_OPTIONS}
          value={values.to_type ?? ''}
          onChange={(event) => onChange('to_type', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="To Account"
          required
          options={accountsFor(values.to_type)}
          value={values.to_account_id ?? ''}
          onChange={(event) => onChange('to_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Amount"
          min="0"
          step="any"
          required
          value={values.amount ?? ''}
          onChange={(event) => onChange('amount', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputCalendar
          label="Date"
          required
          value={values.date ?? ''}
          onChange={(event) => onChange('date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Narration"
          value={values.narration ?? ''}
          onChange={(event) => onChange('narration', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
