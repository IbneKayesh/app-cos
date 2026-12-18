import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputText from "@/components/InputText.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

/** Branch form on the shared 12-column form grid. */
export default function BanksForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={8}>
        <InputText
          label="Name"
          required
          value={values.bank_name ?? ""}
          onChange={(event) => onChange("bank_name", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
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