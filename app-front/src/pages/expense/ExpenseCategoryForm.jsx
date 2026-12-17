import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Expense category form. The sub-ledger party is created by the API. */
export default function ExpenseCategoryForm({ values, onChange, ledgers }) {
  return (
    <FormGrid>
      <FormColumn span={6}>
        <Dropdown
          label="Expense Ledger"
          required
          options={ledgers}
          value={values.account_id ?? ''}
          onChange={(event) => onChange('account_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="account_code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Category Name"
          required
          maxLength={150}
          value={values.name_en ?? ''}
          onChange={(event) => onChange('name_en', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Category Code (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.code ?? ''}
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
        <InputText
          label="Sub-ledger Party (auto)"
          disabled
          placeholder="Created with the category"
          value={values.party_name ?? ''}
        />
      </FormColumn>

      <FormColumn span={12}>
        <InputTextArea
          label="Description"
          rows={3}
          value={values.description ?? ''}
          onChange={(event) => onChange('description', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
