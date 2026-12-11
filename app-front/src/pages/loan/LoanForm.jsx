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

const STATUS_OPTIONS = [
  { value: 'Applied', label: 'Applied' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Active', label: 'Active' },
  { value: 'Closed', label: 'Closed' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Defaulted', label: 'Defaulted' },
];

/** Loan application form on the shared 12-column form grid. */
export default function LoanForm({
  values,
  onChange,
  branches,
  memberAccounts,
  parties,
  ledgers,
}) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Member Account"
          required
          options={memberAccounts}
          value={values.member_account_id ?? ''}
          onChange={(event) => onChange('member_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Sub-ledger Party"
          required
          options={parties}
          value={values.party_id ?? ''}
          onChange={(event) => onChange('party_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Loan No (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.loan_no ?? ''}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Principal Amount"
          min="0"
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
        <InputText
          label="Calculation Method"
          required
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

      <FormColumn span={4}>
        <Dropdown
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status ?? ''}
          onChange={(event) => onChange('status', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Loan Receivable Ledger"
          required
          options={ledgers}
          value={values.ledger_account_id ?? ''}
          onChange={(event) => onChange('ledger_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Profit Income Ledger"
          required
          options={ledgers}
          value={values.income_account_id ?? ''}
          onChange={(event) => onChange('income_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Penalty Income Ledger"
          required
          options={ledgers}
          value={values.penalty_account_id ?? ''}
          onChange={(event) => onChange('penalty_account_id', event.target.value)}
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
