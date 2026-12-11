import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputText from '@/components/InputText.jsx';

const SOURCE_OPTIONS = [
  { value: 'Member Accounts', label: 'Member Accounts' },
  { value: 'Expenses', label: 'Expenses' },
  { value: 'Loans', label: 'Loans' },
  { value: 'Other', label: 'Other' },
];

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Party form: a sub-ledger attached to one chart-of-accounts ledger. */
export default function PartyForm({ values, onChange, ledgers, branches }) {
  return (
    <FormGrid>
      <FormColumn span={6}>
        <Dropdown
          label="Ledger Account (parent)"
          required
          options={ledgers}
          value={values.account_id ?? ''}
          onChange={(event) => onChange('account_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Party Name"
          required
          maxLength={50}
          value={values.party_name ?? ''}
          onChange={(event) => onChange('party_name', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Source"
          required
          options={SOURCE_OPTIONS}
          value={values.source_type ?? ''}
          onChange={(event) => onChange('source_type', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputCalendar
          label="Party Date"
          required
          value={values.party_date ?? ''}
          onChange={(event) => onChange('party_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Address"
          value={values.party_address ?? ''}
          onChange={(event) => onChange('party_address', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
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
