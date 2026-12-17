import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';

const DURATION_UNIT_OPTIONS = [
  { value: 'Days', label: 'Days' },
  { value: 'Months', label: 'Months' },
  { value: 'Years', label: 'Years' },
];

const CALCULATION_METHOD_OPTIONS = [
  { value: 'Reducing Balance', label: 'Reducing Balance' },
  { value: 'Flat', label: 'Flat' },
];

/** Loan application form on the shared 12-column form grid. */
export default function LoanForm({
  values,
  onChange,
  branches,
  members,
  products,
  savingsAccounts,
}) {
  const savingsOptions = (savingsAccounts ?? []).filter(
    (row) => !values.member_id || row.member_id === values.member_id,
  );

  return (
    <FormGrid>
      <FormColumn span={4}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="branch_code:No,name_en:Name,address_en:Address"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Member"
          required
          options={members}
          value={values.member_id ?? ''}
          onChange={(event) => onChange('member_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="member_no:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Loan Product"
          required
          options={products}
          value={values.product_id ?? ''}
          onChange={(event) => onChange('product_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="product_code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Loan No (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.loan_account_no ?? ''}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Linked Savings Account"
          required
          options={savingsOptions}
          value={values.savings_id ?? ''}
          placeholder="Select savings account"
          onChange={(event) => onChange('savings_id', event.target.value)}
          optionValue="id"
          optionLabel="savings_account_no"
          optionGrid="savings_account_no:No,member_name:Member Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Principal Amount"
          min="0.01"
          step="any"
          required
          value={values.principal_amount ?? ''}
          onChange={(event) => onChange('principal_amount', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Profit Rate (%)"
          min="0"
          max="100"
          step="any"
          required
          value={values.profit_rate ?? ''}
          onChange={(event) => onChange('profit_rate', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Calculation Method"
          required
          options={CALCULATION_METHOD_OPTIONS}
          value={values.calculation_method ?? ''}
          onChange={(event) => onChange('calculation_method', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputCalendar
          label="Application Date"
          required
          value={values.application_date ?? ''}
          onChange={(event) => onChange('application_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Duration"
          min="1"
          required
          value={values.duration ?? ''}
          onChange={(event) => onChange('duration', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Duration Unit"
          required
          options={DURATION_UNIT_OPTIONS}
          value={values.duration_unit ?? ''}
          onChange={(event) => onChange('duration_unit', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Total Installments"
          min="1"
          required
          value={values.total_installments ?? ''}
          onChange={(event) => onChange('total_installments', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={12}>
        <InputTextArea
          label="Purpose"
          rows={3}
          value={values.purpose ?? ''}
          onChange={(event) => onChange('purpose', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
