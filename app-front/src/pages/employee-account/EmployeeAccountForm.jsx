import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputText from "@/components/InputText.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputNumber from "@/components/InputNumber.jsx";

const METHOD_OPTIONS = [
  { value: "Daily balance", label: "Daily balance" },
  { value: "Monthly balance", label: "Monthly balance" },
  { value: "Average balance", label: "Average balance" },
];

const STATUS_OPTIONS = [
  { value: "Pending", label: "Pending" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Closed", label: "Closed" },
  { value: "Blocked", label: "Blocked" },
  { value: "Stopped", label: "Stopped" },
];

/** Savings account form on the shared 12-column form grid. */
export default function EmployeeAccountForm({
  values,
  onChange,
  members,
  products,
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
        {/* <Dropdown
          label="Ledger Account"
          required
          options={ledgers}
          value={values.chart_of_accounts_id ?? ""}
          onChange={(event) =>
            onChange("chart_of_accounts_id", event.target.value)
          }
          optionValue="id"
          optionLabel="name_en"
          optionGrid="account_code:No,name_en:Name,parent_name:Parent"
        /> */}
        <InputText
          label="Ledger Account (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.chart_of_accounts_name ?? ""}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Sub Ledger Account (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.sub_ledger_id ?? ""}
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Employee Account (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.employee_account_no ?? ""}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputCalendar
          label="Opening Date"
          required
          value={values.opening_date ?? ""}
          onChange={(event) => onChange("opening_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputCalendar
          label="Closing Date"
          required={false}
          value={values.closing_date ?? ""}
          onChange={(event) => onChange("closing_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputNumber
          label="Maximum Balance"
          min="0"
          step="any"
          required
          value={values.maximum_balance ?? ""}
          onChange={(event) => onChange("maximum_balance", event.target.value)}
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
