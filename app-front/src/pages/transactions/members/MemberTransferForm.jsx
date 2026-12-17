import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';

/** Savings transfer form between two members. */
export default function MemberTransferForm({ values, onChange, accounts }) {
  return (
    <FormGrid>
      <FormColumn span={6}>
        <Dropdown
          label="From Savings Account"
          required
          options={accounts}
          value={values.from_savings_account_id ?? ''}
          onChange={(event) => onChange('from_savings_account_id', event.target.value)}
          optionValue="id"
          optionLabel="savings_account_no"
          optionGrid="savings_account_no:No,member_name:Member Name"
        />
      </FormColumn>

      <FormColumn span={6}>
        <Dropdown
          label="To Savings Account"
          required
          options={accounts}
          value={values.to_savings_account_id ?? ''}
          onChange={(event) => onChange('to_savings_account_id', event.target.value)}
          optionValue="id"
          optionLabel="savings_account_no"
          optionGrid="savings_account_no:No,member_name:Member Name"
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
