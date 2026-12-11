import Dropdown from '@/components/Dropdown.jsx';
import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

const MONTH_OPTIONS = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

/** Society form on a 12-column grid; each FormColumn spans 3, 4, 6 or 8 columns. */
export default function SocietyForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={2}>
        <InputText
          label="Society Code"
          required
          value={values.society_code ?? ''}
          onChange={(event) => onChange('society_code', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Registration No"
          value={values.registration_no ?? ''}
          onChange={(event) => onChange('registration_no', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputCalendar
          label="Registration Date"
          required
          value={values.registration_date ?? ''}
          onChange={(event) => onChange('registration_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={1}>
        <Dropdown
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status ?? ''}
          onChange={(event) => onChange('status', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={5}>
        <InputText
          label="Society Name"
          required
          value={values.name_en ?? ''}
          onChange={(event) => onChange('name_en', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputText
          label="Society Name (Bangla)"
          value={values.name_bn ?? ''}
          onChange={(event) => onChange('name_bn', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Email"
          type="email"
          required
          value={values.email ?? ''}
          onChange={(event) => onChange('email', event.target.value)}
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

      <FormColumn span={2}>
        <InputText
          label="Logo Path"
          required
          value={values.logo ?? ''}
          onChange={(event) => onChange('logo', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Country"
          required
          value={values.country ?? ''}
          onChange={(event) => onChange('country', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={1}>
        <InputText
          label="Currency Code"
          required
          value={values.currency_code ?? ''}
          onChange={(event) => onChange('currency_code', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Timezone"
          required
          value={values.timezone ?? ''}
          onChange={(event) => onChange('timezone', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Financial Year Starts"
          required
          options={MONTH_OPTIONS}
          value={values.financial_year_start ?? ''}
          onChange={(event) => onChange('financial_year_start', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputTextArea
          label="Address"
          value={values.address_en ?? ''}
          onChange={(event) => onChange('address_en', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputTextArea
          label="Address (Bangla)"
          value={values.address_bn ?? ''}
          onChange={(event) => onChange('address_bn', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
