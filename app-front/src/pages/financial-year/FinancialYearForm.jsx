import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputText from '@/components/InputText.jsx';

const CURRENT_OPTIONS = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

/** Financial year form on the shared 12-column form grid. */
export default function FinancialYearForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <InputText
          label="Financial Year"
          required
          value={values.year_name ?? ''}
          onChange={(event) => onChange('year_name', event.target.value)}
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
          label="End Date"
          required
          value={values.end_date ?? ''}
          onChange={(event) => onChange('end_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Current Year"
          required
          options={CURRENT_OPTIONS}
          value={values.is_current ?? ''}
          onChange={(event) => onChange('is_current', event.target.value)}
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
