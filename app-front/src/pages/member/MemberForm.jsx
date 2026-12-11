import FormGrid, { FormColumn } from '@/components/FormGrid.jsx';
import Dropdown from '@/components/Dropdown.jsx';
import InputCalendar from '@/components/InputCalendar.jsx';
import InputNumber from '@/components/InputNumber.jsx';
import InputPassword from '@/components/InputPassword.jsx';
import InputText from '@/components/InputText.jsx';
import InputTextArea from '@/components/InputTextArea.jsx';

const GROUP_OPTIONS = [
  { value: 'General', label: 'General' },
  { value: 'Employees', label: 'Employees' },
  { value: 'References', label: 'References' },
];

const ROLE_OPTIONS = [
  { value: 'Member', label: 'Member' },
  { value: 'Users', label: 'Users' },
  { value: 'Admin', label: 'Admin' },
  { value: 'Super Admin', label: 'Super Admin' },
];

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

const STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Stopped', label: 'Stopped' },
];

/** Member form on the shared 12-column form grid. */
export default function MemberForm({ values, onChange, isEdit, branches }) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <InputText
          label="Member No (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.member_no ?? ''}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Full Name"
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

      <FormColumn span={4}>
        <InputText
          label="Name (Bangla)"
          value={values.name_bn ?? ''}
          onChange={(event) => onChange('name_bn', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Member Group"
          required
          options={GROUP_OPTIONS}
          value={values.member_group ?? ''}
          onChange={(event) => onChange('member_group', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Role"
          required
          options={ROLE_OPTIONS}
          value={values.member_role ?? ''}
          onChange={(event) => onChange('member_role', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Gender"
          required
          options={GENDER_OPTIONS}
          value={values.gender ?? ''}
          onChange={(event) => onChange('gender', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputCalendar
          label="Date of Birth"
          value={values.date_of_birth ?? ''}
          onChange={(event) => onChange('date_of_birth', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputCalendar
          label="Joining Date"
          required
          value={values.joining_date ?? ''}
          onChange={(event) => onChange('joining_date', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ''}
          onChange={(event) => onChange('branch_id', event.target.value)}
        />
      </FormColumn>

      {!isEdit && (
        <FormColumn span={4}>
          <InputPassword
            label="Login Password"
            required
            value={values.login_password ?? ''}
            onChange={(event) => onChange('login_password', event.target.value)}
          />
        </FormColumn>
      )}

      <FormColumn span={4}>
        <InputNumber
          label="Share Count"
          min="0"
          value={values.share_count ?? ''}
          onChange={(event) => onChange('share_count', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Father's Name"
          value={values.father_name ?? ''}
          onChange={(event) => onChange('father_name', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Mother's Name"
          value={values.mother_name ?? ''}
          onChange={(event) => onChange('mother_name', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Spouse"
          value={values.spouse_name ?? ''}
          onChange={(event) => onChange('spouse_name', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Phone"
          type="tel"
          value={values.phone ?? ''}
          onChange={(event) => onChange('phone', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Email"
          type="email"
          value={values.email ?? ''}
          onChange={(event) => onChange('email', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="NID Number"
          value={values.nid_number ?? ''}
          onChange={(event) => onChange('nid_number', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Birth Certificate No"
          value={values.birth_certificate_no ?? ''}
          onChange={(event) => onChange('birth_certificate_no', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Occupation"
          value={values.occupation ?? ''}
          onChange={(event) => onChange('occupation', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputTextArea
          label="Present Address"
          value={values.present_address ?? ''}
          onChange={(event) => onChange('present_address', event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputTextArea
          label="Permanent Address"
          value={values.permanent_address ?? ''}
          onChange={(event) => onChange('permanent_address', event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
