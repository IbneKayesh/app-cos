import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';

const DURATION_UNIT_OPTIONS = [
  { value: 'Days', label: 'Days' },
  { value: 'Months', label: 'Months' },
  { value: 'Years', label: 'Years' },
];

const FREQUENCY_OPTIONS = [
  { value: 'On maturity', label: 'On maturity' },
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Quarterly', label: 'Quarterly' },
];

const STATUS_OPTIONS = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Matured', label: 'Matured' },
  { value: 'Closed', label: 'Closed' },
  { value: 'Stopped', label: 'Stopped' },
];

/** FDR account form on the shared 12-column form grid. */
export default function FdrAccountForm({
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
        <Dropdown
          label="FDR Ledger"
          required
          options={ledgers}
          value={values.ledger_account_id ?? ''}
          onChange={(event) => onChange('ledger_account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="FDR No (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.fdr_no ?? ''}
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
        <InputCalendar
          label="Start Date"
          required
          value={values.start_date ?? ''}
          onChange={(event) => onChange('start_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputCalendar
          label="Maturity Date"
          required
          value={values.maturity_date ?? ''}
          onChange={(event) => onChange('maturity_date', event.target.value)}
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
        <Dropdown
          label="Profit Payment"
          required
          options={FREQUENCY_OPTIONS}
          value={values.profit_payment_frequency ?? ''}
          onChange={(event) => onChange('profit_payment_frequency', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Expected Maturity Amount"
          min="0"
          step="any"
          required
          value={values.expected_maturity_amount ?? ''}
          onChange={(event) => onChange('expected_maturity_amount', event.target.value)}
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
    </FormGrid>
  );
}
