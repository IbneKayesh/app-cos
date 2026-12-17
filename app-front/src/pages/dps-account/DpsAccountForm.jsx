import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputNumber from "@/components/InputNumber.jsx";
import InputText from "@/components/InputText.jsx";

const FREQUENCY_OPTIONS = [
  { value: "Daily", label: "Daily" },
  { value: "Weekly", label: "Weekly" },
  { value: "Half-Monthly", label: "Half-Monthly" },
  { value: "Monthly", label: "Monthly" },
  { value: "Quarterly", label: "Quarterly" },
  { value: "Half-Yearly", label: "Half-Yearly" },
  { value: "Yearly", label: "Yearly" },
];

const DURATION_UNIT_OPTIONS = [
  // { value: "Days", label: "Days" },
  { value: "Months", label: "Months" },
  // { value: "Years", label: "Years" },
];

const STATUS_OPTIONS = [
  { value: "Pending", label: "Pending" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Closed", label: "Closed" },
  { value: "Blocked", label: "Blocked" },
  { value: "Stopped", label: "Stopped" },
  { value: "Matured", label: "Matured" },
  { value: "Defaulted", label: "Defaulted" },
];

/** DPS account form on the shared 12-column form grid. */
export default function DpsAccountForm({
  values,
  onChange,
  members,
  products,
  savings,
}) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <Dropdown
          label="Member Account"
          required
          options={members}
          value={values.member_id ?? ""}
          onChange={(event) => onChange("member_id", event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="member_no:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Products"
          required
          options={products}
          value={values.product_id ?? ""}
          onChange={(event) => onChange("product_id", event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="product_code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Savings Account (Linked)"
          required
          options={savings}
          value={values.savings_id ?? ""}
          onChange={(event) => onChange("savings_id", event.target.value)}
          optionValue="id"
          optionLabel="savings_account_no"
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Installment Amount"
          min="0"
          required
          value={values.installment_amount ?? ""}
          onChange={(event) =>
            onChange("installment_amount", event.target.value)
          }
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Frequency"
          required
          options={FREQUENCY_OPTIONS}
          value={values.frequency ?? ""}
          onChange={(event) => onChange("frequency", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Profit Rate (%)"
          min="0"
          max="100"
          step="any"
          required
          value={values.profit_rate ?? ""}
          onChange={(event) => onChange("profit_rate", event.target.value)}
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
          label="Maturity Date"
          required
          value={values.maturity_date ?? ""}
          onChange={(event) => onChange("maturity_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Duration"
          min="1"
          required
          value={values.duration ?? ""}
          onChange={(event) => onChange("duration", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Duration Unit"
          required
          options={DURATION_UNIT_OPTIONS}
          value={values.duration_unit ?? ""}
          onChange={(event) => onChange("duration_unit", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Total Installments"
          min="1"
          required
          value={values.total_installments ?? ""}
          onChange={(event) =>
            onChange("total_installments", event.target.value)
          }
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Expected Maturity Amount"
          min="0"
          required
          value={values.expected_maturity_amount ?? ""}
          onChange={(event) =>
            onChange("expected_maturity_amount", event.target.value)
          }
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Closing Maturity Amount"
          min="0"
          required
          value={values.closing_maturity_amount ?? ""}
          onChange={(event) =>
            onChange("closing_maturity_amount", event.target.value)
          }
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputText
          label="Calculation Method"
          required
          value={values.calculation_method ?? ""}
          onChange={(event) =>
            onChange("calculation_method", event.target.value)
          }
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
    </FormGrid>
  );
}
