import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Branch form on the shared 12-column form grid. */
export default function BranchForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <InputText
          label="Branch Code"
          required
          value={values.branch_code ?? ''}
          onChange={(event) => onChange('branch_code', event.target.value)}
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
        <InputCalendar
          label="Opening Date"
          required
          value={values.opening_date ?? ''}
          onChange={(event) => onChange('opening_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputText
          label="Phone"
          type="tel"
          value={values.phone ?? ''}
          onChange={(event) => onChange('phone', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Email"
          type="email"
          value={values.email ?? ''}
          onChange={(event) => onChange('email', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputTextArea
          label="Address"
          value={values.address_en ?? ''}
          onChange={(event) => onChange('address_en', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={12}>
        <InputTextArea
          label="Address (Bangla)"
          value={values.address_bn ?? ''}
          onChange={(event) => onChange('address_bn', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
