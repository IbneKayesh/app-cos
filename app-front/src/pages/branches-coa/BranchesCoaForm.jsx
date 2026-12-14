import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import { STATUS_OPTIONS } from "@/lib/utils.js";

/** Branch ledger form on the shared 12-column grid. */
export default function BranchesCoaForm({
  values,
  onChange,
  branches,
  ledgers,
}) {
  return (
    <FormGrid>
      <FormColumn span={5}>
        <Dropdown
          label="Branch"
          required
          options={branches}
          value={values.branch_id ?? ""}
          onChange={(event) => onChange("branch_id", event.target.value)}
          optionValue="id"
          optionLabel="name_en"
          optionGrid="branch_code:No,name_en:Name,address_en:Address"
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
          optionGrid="account_code:No,name_en:Name,parent_name:Parent"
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
