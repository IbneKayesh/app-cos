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

      <FormColumn span={3}>
        <InputText
          label="Sub Ledger Account (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.sub_ledger_id ?? ""}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputText
          label="Savings Account (auto)"
          disabled
          placeholder="Auto-generated"
          value={values.savings_account_no ?? ""}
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
        <InputCalendar
          label="Closing Date"
          required={false}
          value={values.closing_date ?? ""}
          onChange={(event) => onChange("closing_date", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Opening Deposit"
          min="0"
          step="any"
          required
          value={values.opening_deposit ?? ""}
          onChange={(event) => onChange("opening_deposit", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Minimum Balance"
          min="0"
          step="any"
          required
          value={values.minimum_balance ?? ""}
          onChange={(event) => onChange("minimum_balance", event.target.value)}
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

      <FormColumn span={3}>
        <Dropdown
          label="Calculation Method"
          required
          options={METHOD_OPTIONS}
          value={values.profit_calculation_method ?? ""}
          onChange={(event) =>
            onChange("profit_calculation_method", event.target.value)
          }
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputNumber
          label="Withdrawal Limit"
          min="0"
          step="any"
          required
          value={values.withdrawal_limit ?? ""}
          onChange={(event) => onChange("withdrawal_limit", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputCalendar
          label="Last Profit Calculation"
          required
          value={values.last_profit_calculation_date ?? ""}
          onChange={(event) =>
            onChange("last_profit_calculation_date", event.target.value)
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
