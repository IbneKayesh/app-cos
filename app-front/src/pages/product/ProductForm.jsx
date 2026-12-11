import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';

const CATEGORY_OPTIONS = [
  { value: 'SAVINGS', label: 'Savings' },
  { value: 'DPS', label: 'DPS' },
  { value: 'FDR', label: 'FDR' },
  { value: 'LOAN', label: 'Loan' },
];

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Product form on the shared 12-column form grid. */
export default function ProductForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <InputText
          label="Product Code (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.code ?? ''}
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

      <FormColumn span={6}>
        <Dropdown
          label="Category"
          required
          options={CATEGORY_OPTIONS}
          value={values.product_category ?? ''}
          onChange={(event) => onChange('product_category', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={12}>
        <InputTextArea
          label="Description"
          value={values.description ?? ''}
          onChange={(event) => onChange('description', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
