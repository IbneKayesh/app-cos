import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputText from "@/components/InputText.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

const ACCOUNT_TYPE_OPTIONS = [
  { value: "ASSET", label: "Asset" },
  { value: "LIABILITY", label: "Liability" },
  { value: "EQUITY", label: "Equity" },
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expense" },
];

const BALANCE_OPTIONS = [
  { value: "DEBIT", label: "Debit" },
  { value: "CREDIT", label: "Credit" },
];

/** Ledger account form on the shared 12-column form grid. */
export default function ChartAccountForm({ values, onChange }) {
  return (
    <FormGrid>
      <FormColumn span={2}>
        <InputText
          label="Account Code"
          required
          value={values.chart_account_no ?? ""}
          onChange={(event) => onChange("chart_account_no", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={4}>
        <InputText
          label="Name"
          required
          value={values.chart_account_name ?? ""}
          onChange={(event) =>
            onChange("chart_account_name", event.target.value)
          }
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Account Type"
          required
          options={ACCOUNT_TYPE_OPTIONS}
          value={values.account_type ?? ""}
          onChange={(event) => onChange("account_type", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <Dropdown
          label="Normal Balance"
          required
          options={BALANCE_OPTIONS}
          value={values.normal_balance ?? ""}
          onChange={(event) => onChange("normal_balance", event.target.value)}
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
