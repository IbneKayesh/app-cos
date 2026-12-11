import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';

const TYPE_OPTIONS = [
  { value: 'Collection', label: 'Collection' },
  { value: 'Withdrawal', label: 'Withdrawal' },
];

/** Collection/withdrawal entry form shared by savings and DPS. */
export default function TransactionForm({ label, values, onChange, accounts, cashAccounts }) {
  return (
    <FormGrid>
      <FormColumn span={6}>
        <Dropdown
          label={`${label} Account`}
          required
          options={accounts}
          value={values.account_id ?? ''}
          onChange={(event) => onChange('account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="Transaction"
          required
          options={TYPE_OPTIONS}
          value={values.transaction_type ?? ''}
          onChange={(event) => onChange('transaction_type', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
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

      <FormColumn span={8}>
        <Dropdown
          label="Cash / Bank Ledger"
          required
          options={cashAccounts}
          value={values.cash_account_id ?? ''}
          onChange={(event) => onChange('cash_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={12}>
        <InputText
          label="Narration"
          value={values.narration ?? ''}
          placeholder="Optional note for this transaction"
          onChange={(event) => onChange('narration', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
