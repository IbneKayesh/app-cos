import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';

/** Expense entry form: category, branch, paying ledger and amount. */
export default function ExpenseEntryForm({
  values,
  onChange,
  categories,
  branches,
  cashAccounts,
}) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <Dropdown
          label="Expense Category"
          required
          options={categories}
          value={values.expense_category_id ?? ''}
          onChange={(event) => onChange('expense_category_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="branch_code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Paid From"
          required
          options={cashAccounts}
          value={values.cash_account_id ?? ''}
          onChange={(event) => onChange('cash_account_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="account_code:No,name_en:Name"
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
