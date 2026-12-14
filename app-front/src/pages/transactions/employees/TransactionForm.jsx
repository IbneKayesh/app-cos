import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputNumber from "@/components/InputNumber.jsx";
import InputText from "@/components/InputText.jsx";
import { EMPLOYEE_TRN_TYPE_OPTIONS } from "@/lib/utils.js";

/** Collection/withdrawal entry form shared by savings and DPS. */
export default function TransactionForm({
  values,
  onChange,
  parties_a,
  parties_b,
}) {
  return (
    <FormGrid>
      <FormColumn span={2}>
        <Dropdown
          label="Transaction"
          required
          options={EMPLOYEE_TRN_TYPE_OPTIONS}
          value={values.transaction_type ?? ""}
          onChange={(event) => onChange("transaction_type", event.target.value)}
        />
      </FormColumn>
      <FormColumn span={5}>
        <Dropdown
          label={`${values.transaction_type === "Day Opening" ? "From" : "To"} Account`}
          required
          options={parties_a}
          value={values.party_id_a ?? ""}
          onChange={(event) => onChange("party_id_a", event.target.value)}
          optionValue="id"
          optionLabel="party_name"
          optionGrid="party_name:Sub-Ledger,member_name:Member Name,chart_of_accounts_name:Ledger"
        />
      </FormColumn>
      <FormColumn span={5}>
        <Dropdown
          label={`${values.transaction_type === "Day Opening" ? "To" : "From"} Account`}
          required
          options={parties_b}
          value={values.party_id_b ?? ""}
          onChange={(event) => onChange("party_id_b", event.target.value)}
          optionValue="id"
          optionLabel="party_name"
          optionGrid="party_name:Sub-Ledger,member_name:Member Name,chart_of_accounts_name:Ledger"
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputNumber
          label="Amount"
          min="0"
          step="any"
          required
          value={values.trn_amount ?? ""}
          onChange={(event) => onChange("trn_amount", event.target.value)}
        />
      </FormColumn>

      <FormColumn span={2}>
        <InputCalendar
          label="Date"
          required
          value={values.trn_date ?? ""}
          onChange={(event) => onChange("trn_date", event.target.value)}
        />
      </FormColumn>
      <FormColumn span={8}>
        <InputText
          label="Narration"
          required
          value={values.trn_narration ?? ""}
          placeholder="Optional note for this transaction"
          onChange={(event) => onChange("trn_narration", event.target.value)}
        />
      </FormColumn>
    </FormGrid>
  );
}
