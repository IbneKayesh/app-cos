import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputNumber from "@/components/InputNumber.jsx";
import InputText from "@/components/InputText.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

const PARTY_SOURCE_OPTIONS = [
  { value: "Employees", label: "Employees" },
  { value: "Cashbook", label: "Cashbook" },
  { value: "Bank", label: "Bank" },
];

/** Party form: a sub-ledger attached to one chart-of-accounts ledger. */
export default function PartyForm({ values, onChange, ledgers, subLedgers }) {
  return (
    <FormGrid>
      <FormColumn span={2}>
        <Dropdown
          label="Source"
          required
          options={PARTY_SOURCE_OPTIONS}
          value={values.source_type ?? ""}
          onChange={(event) => onChange("source_type", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={5}>
        <Dropdown
          label="Ledger Account"
          required
          options={ledgers}
          value={values.chart_of_accounts_id ?? ""}
          onChange={(event) =>
            onChange("chart_of_accounts_id", event.target.value)
          }
          optionValue="id"
          optionLabel="name_en"
          optionGrid="account_code:No,name_en:Name"
        />
      </FormColumn>

      <FormColumn span={5}>
        <Dropdown
          label="Sub-Ledger Account"
          required
          options={subLedgers}
          value={values.account_id ?? ""}
          onChange={(event) => onChange("account_id", event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="member_no:No,name_en:Name,member_group:Group"
        />
      </FormColumn>

      <FormColumn span={6}>
        <InputText
          label="Party Name"
          required
          maxLength={50}
          value={values.party_name ?? ""}
          onChange={(event) => onChange("party_name", event.target.value)}
        />
      </FormColumn>

      {/* <FormColumn span={2}>
        <InputCalendar
          label="Party Date"
          required
          value={values.party_date ?? ""}
          onChange={(event) => onChange("party_date", event.target.value)}
        />
      </FormColumn> */}

      <FormColumn span={6}>
        <InputText
          label="Address"
          value={values.party_address ?? ""}
          onChange={(event) => onChange("party_address", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={3}>
        <InputNumber
          label="Current Balance"
          min="0"
          step="any"
          required
          value={values.current_balance ?? ""}
          onChange={(event) => onChange("current_balance", event.target.value)}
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
        <InputNumber
          label="Maximum Balance"
          min="0"
          step="any"
          required
          value={values.maximum_balance ?? ""}
          onChange={(event) => onChange("maximum_balance", event.target.value)}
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
