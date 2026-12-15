import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import InputCalendar from "@/components/InputCalendar.jsx";
import InputNumber from "@/components/InputNumber.jsx";
import InputText from "@/components/InputText.jsx";

/** DPS account form on the shared 12-column form grid. */
export default function DpsAccountView({
  values,
}) {
  return (
    <FormGrid>
      <FormColumn span={3}>
        <InputText
          label="Product"
          required
          value={values.product_name ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Member"
          required
          value={values.member_name ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Ledger Account"
          required
          value={values.chart_of_accounts_name ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Savings Account (Linked)"
          required
          value={values.savings_account_no ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Installment Amount"
          required
          value={values.installment_amount ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Frequency"
          required
          value={values.frequency ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Profit Rate (%)"
          required
          value={values.profit_rate ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Start Date"
          required
          value={values.start_date ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Maturity Date"
          required
          value={values.maturity_date ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Duration"
          required
          value={values.duration ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Duration Unit"
          required
          value={values.duration_unit ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Total Installments"
          required
          value={values.total_installments ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Expected Maturity Amount"
          required
          value={values.expected_maturity_amount ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Closing Maturity Amount"
          required
          value={values.closing_maturity_amount ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Calculation Method"
          required
          value={values.calculation_method ?? ""}
          disabled
        />
      </FormColumn>
      <FormColumn span={3}>
        <InputText
          label="Status"
          required
          value={values.status ?? ""}
          disabled
        />
      </FormColumn>
    </FormGrid>
  );
}
