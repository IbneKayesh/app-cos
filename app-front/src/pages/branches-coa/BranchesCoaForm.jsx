import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

/** Branch ledger form on the shared 12-column grid. */
export default function BranchesCoaForm({ values, onChange, branches, accounts }) {
  return (
    <FormGrid>
      <FormColumn span={6}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <Dropdown
          label="Ledger Account"
          required
          options={accounts}
          value={values.account_id ?? ''}
          onChange={(event) => onChange('account_id', event.target.value)}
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
