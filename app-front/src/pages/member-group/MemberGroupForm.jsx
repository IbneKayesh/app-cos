import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputText from '@/components/InputText.jsx';

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Group settings: equal share value and how many members take part. */
export default function MemberGroupForm({ values, onChange, branches, isEdit }) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <InputText
          label="Group No (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.group_no ?? ''}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Group Name"
          required
          value={values.group_name ?? ''}
          onChange={(event) => onChange('group_name', event.target.value)}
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

      <FormColumn span={4}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="branch_code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Share Value (per member / month)"
          required
          min="1"
          step="any"
          placeholder="500, 1000, 1500..."
          value={values.share_value ?? ''}
          onChange={(event) => onChange('share_value', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Members in Group"
          required
          min="2"
          max="100"
          step="1"
          placeholder="12"
          value={values.member_limit ?? ''}
          onChange={(event) => onChange('member_limit', event.target.value)}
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

      <FormColumn span={8}>
        <p className="muted" style={{ alignSelf: 'end', paddingBottom: 4 }}>
          {isEdit
            ? 'Share value and member count are locked once collections have started.'
            : 'Every member deposits the same share value each month. The month’s whole collection goes to one member.'}
        </p>
      </FormColumn>
    </FormGrid>
  );
}
