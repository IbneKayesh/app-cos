import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputText from '@/components/InputText.jsx';

const ACCOUNT_TYPE_OPTIONS = [
  { value: 'ASSET', label: 'Asset' },
  { value: 'LIABILITY', label: 'Liability' },
  { value: 'EQUITY', label: 'Equity' },
  { value: 'INCOME', label: 'Income' },
  { value: 'EXPENSE', label: 'Expense' },
];

const BALANCE_OPTIONS = [
  { value: 'DEBIT', label: 'Debit' },
  { value: 'CREDIT', label: 'Credit' },
];

const YES_NO_OPTIONS = [
  { value: 'false', label: 'No' },
  { value: 'true', label: 'Yes' },
];

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Ledger account form on the shared 12-column form grid. */
export default function ChartOfAccountForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <InputText
          label="Account Code"
          required
          value={values.account_code ?? ''}
          onChange={(event) => onChange('account_code', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Name"
          required
          value={values.name_en ?? ''}
          onChange={(event) => onChange('name_en', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status ?? ''}
          onChange={(event) => onChange('status', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Name (Bangla)"
          value={values.name_bn ?? ''}
          onChange={(event) => onChange('name_bn', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="Account Type"
          required
          options={ACCOUNT_TYPE_OPTIONS}
          value={values.account_type ?? ''}
          onChange={(event) => onChange('account_type', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <Dropdown
          label="Normal Balance"
          required
          options={BALANCE_OPTIONS}
          value={values.normal_balance ?? ''}
          onChange={(event) => onChange('normal_balance', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Is Group Account"
          required
          options={YES_NO_OPTIONS}
          value={values.is_group ?? ''}
          onChange={(event) => onChange('is_group', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="System Account"
          required
          options={YES_NO_OPTIONS}
          value={values.is_system_account ?? ''}
          onChange={(event) => onChange('is_system_account', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
