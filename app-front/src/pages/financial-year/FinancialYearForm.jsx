import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputText from "@/components/InputText.jsx";
import { BOOL_OPTIONS, STATUS_OPTIONS } from "@/lib/utils.js";

/** Financial year form on the shared 12-column form grid. */
export default function FinancialYearForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <InputText
          label="Financial Year"
          required
          value={values.year_name ?? ""}
          onChange={(event) => onChange("year_name", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputCalendar
          label="Start Date"
          required
          value={values.start_date ?? ""}
          onChange={(event) => onChange("start_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputCalendar
          label="End Date"
          required
          value={values.end_date ?? ""}
          onChange={(event) => onChange("end_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Current Year"
          required
          options={BOOL_OPTIONS}
          value={values.is_current ?? ""}
          onChange={(event) => onChange("is_current", event.target.value)}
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
