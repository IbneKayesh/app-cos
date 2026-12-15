import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputText from "@/components/InputText.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

/** Accounting period form on the shared 12-column form grid. */
export default function AccountingPeriodForm({ values, onChange, years }) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <Dropdown
          label="Financial Year"
          required
          options={years}
          value={values.financial_year_id ?? ""}
          onChange={(event) =>
            onChange("financial_year_id", event.target.value)
          }
          optionValue="id"
          optionLabel="year_name"
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputText
          label="Period Name"
          required
          value={values.period_name ?? ""}
          onChange={(event) => onChange("period_name", event.target.value)}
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
