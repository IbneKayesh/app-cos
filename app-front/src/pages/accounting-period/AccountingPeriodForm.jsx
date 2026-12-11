import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputText from '@/components/InputText.jsx';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];

/** Accounting period form on the shared 12-column form grid. */
export default function AccountingPeriodForm({ values, onChange, years }) {
  return (
    <FormGrid>
      <FormColumn span={6}>
        <Dropdown
          label="Financial Year"
          required
          options={years}
          value={values.financial_year_id ?? ''}
          onChange={(event) => onChange('financial_year_id', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Period Name"
          required
          value={values.period_name ?? ''}
          onChange={(event) => onChange('period_name', event.target.value)}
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
