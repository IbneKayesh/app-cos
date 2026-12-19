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
export default function SavingsAccountForm({
  values,
  onChange,
  banks,
  members,
  charts,
}) {
  return (
    <FormGrid>
      <FormColumn span={4}>
        <Dropdown
          label="Bank Account"
          required
          options={banks}
          value={values.bank_id ?? ""}
          onChange={(event) => onChange("bank_id", event.target.value)}
          optionValue="id"
          optionLabel="bank_name"
          optionGrid="bank_name:Name"
        />
      </FormColumn>
      <FormColumn span={4}>
        <Dropdown
          label="Member Account"
          required
          options={members}
          value={values.member_id ?? ""}
          onChange={(event) => onChange("member_id", event.target.value)}
          optionValue="id"
          optionLabel="member_name"
          optionGrid="member_no:No,member_name:Name"
        />
      </FormColumn>

      <FormColumn span={4}>
        <Dropdown
          label="Chart of Account"
          required
          options={charts}
          value={values.chart_account_id ?? ""}
          onChange={(event) => onChange("chart_account_id", event.target.value)}
          optionValue="id"
          optionLabel="chart_account_name"
          optionGrid="chart_account_no:No,chart_account_name:Name,account_type:Type,normal_balance:Balance"
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputText
          label="Sub Ledger (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.party_ledger_name ?? ""}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Account No"
          required
          placeholder="Account No"
          value={values.account_no ?? ""}
          onChange={(event) => onChange("account_no", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={5}>
        <InputText
          label="Account Name"
          required
          placeholder="Account Name"
          value={values.account_name ?? ""}
          onChange={(event) => onChange("account_name", event.target.value)}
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

      <FormColumn span={3}>
        <InputNumber
          label="Minimum Balance"
          min="0"
          step="any"
          required
          value={values.minimum_balance ?? ""}
          onChange={(event) => onChange("minimum_balance", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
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
