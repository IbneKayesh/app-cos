import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputText from "@/components/InputText.jsx";
import InputTextArea from "@/components/InputTextArea.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

/** Branch form on the shared 12-column form grid. */
export default function BranchForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={2}>
        <InputText
          label="Branch No (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.branch_code ?? ""}
        />
      </FormColumn>

      <FormColumn span={5}>
        <InputText
          label="Name"
          required
          value={values.name_en ?? ""}
          onChange={(event) => onChange("name_en", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={1}>
        <Dropdown
          label="Status"
          required
          options={STATUS_OPTIONS}
          value={values.status ?? ""}
          onChange={(event) => onChange("status", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Name (Bangla)"
          value={values.name_bn ?? ""}
          onChange={(event) => onChange("name_bn", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputCalendar
          label="Opening Date"
          required
          value={values.opening_date ?? ""}
          onChange={(event) => onChange("opening_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Phone"
          type="tel"
          value={values.phone ?? ""}
          onChange={(event) => onChange("phone", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Email"
          type="email"
          value={values.email ?? ""}
          onChange={(event) => onChange("email", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputTextArea
          label="Address"
          value={values.address_en ?? ""}
          onChange={(event) => onChange("address_en", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputTextArea
          label="Address (Bangla)"
          value={values.address_bn ?? ""}
          onChange={(event) => onChange("address_bn", event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
