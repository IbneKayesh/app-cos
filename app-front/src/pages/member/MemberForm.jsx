import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputText from "@/components/InputText.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

/** Member form on the shared 12-column form grid. */
export default function MemberForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <InputText
          label="Member No"
          required
          placeholder="Member No"
          value={values.member_no ?? ""}
          onChange={(event) => onChange("member_no", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Full Name"
          required
          value={values.member_name ?? ""}
          onChange={(event) => onChange("member_name", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status ?? ""}
          onChange={(event) => onChange("status", event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
