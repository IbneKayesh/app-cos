import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import InputText from "@/components/InputText.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Collection/withdrawal entry form shared by savings and DPS. */
export default function MemberView({ values, lines, totals }) {
  const tbColumns = [
    { key: "savings_account_no", label: "A/C" },
    { key: "opening_date", label: "Open" },
    { key: "closing_date", label: "Close" },
    { key: "minimum_balance", label: "Minimum", type: "money" },
    { key: "opening_deposit", label: "Opening", type: "money" },
    { key: "withdrawal_limit", label: "Withdrwal", type: "money" },
    { key: "profit_rate", label: "Rate", type: "money" },
    { key: "profit_calculation_method", label: "Method", type: "money" },
    {
      key: "last_profit_calculation_date",
      label: "Last Calculate",
      type: "date",
    },
    { key: "status", label: "Status", badge: true },
  ];
  const tbColumns_dps = [
    { key: "dps_account_no", label: "A/C" },
    { key: "installment_amount", label: "Installments" },
    { key: "frequency", label: "Frequency" },
    { key: "start_date", label: "Start", type: "Date" },
    { key: "maturity_date", label: "Maturity", type: "date" },
    { key: "duration", label: "Duration" },
    { key: "duration_unit", label: "D.Unit" },
    { key: "total_installments", label: "Installments" },
    {
      key: "profit_rate",
      label: "Profit%",
      type: "date",
    },
    { key: "calculation_method", label: "Method" },
    {
      key: "expected_maturity_amount",
      label: "Expected Maturity",
      type: "money",
    },
    { key: "closing_maturity_amount", label: "Maturity", type: "money" },
    { key: "status", label: "Status", badge: true },
  ];

  return (
    <FormGrid>
      <FormColumn span={2}>
        <InputText
          label="Member No (auto)"
          disabled
          placeholder="Select"
          value={values.member_no ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Member Group"
          disabled
          placeholder="Select"
          value={values.member_group ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Member Role"
          disabled
          placeholder="Select"
          value={values.member_role ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Name (EN)"
          disabled
          placeholder="Select"
          value={values.name_en ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Name (BN)"
          disabled
          placeholder="Select"
          value={values.name_bn ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Father"
          disabled
          placeholder="Select"
          value={values.father_name ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Mother"
          disabled
          placeholder="Select"
          value={values.mother_name ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Spouse Name"
          disabled
          placeholder="Select"
          value={values.spouse_name ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Gender"
          disabled
          placeholder="Select"
          value={values.gender ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="DOB"
          disabled
          placeholder="Select"
          value={values.date_of_birth ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="NID"
          disabled
          placeholder="Select"
          value={values.nid_number ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Birth Certificate No"
          disabled
          placeholder="Select"
          value={values.birth_certificate_no ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Phone"
          disabled
          placeholder="Select"
          value={values.phone ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Email"
          disabled
          placeholder="Select"
          value={values.email ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Occupation"
          disabled
          placeholder="Select"
          value={values.occupation ?? ""}
        />
      </FormColumn>
      <FormColumn span={6}>
        <InputText
          label="Present Address"
          disabled
          placeholder="Select"
          value={values.present_address ?? ""}
        />
      </FormColumn>
      <FormColumn span={4}>
        <InputText
          label="Permanent Address"
          disabled
          placeholder="Select"
          value={values.permanent_address ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Photo"
          disabled
          placeholder="Select"
          value={values.photo_path ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Join Date"
          disabled
          placeholder="Select"
          value={values.joining_date ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Share Count"
          disabled
          placeholder="Select"
          value={values.share_count ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Status"
          disabled
          placeholder="Select"
          value={values.status ?? ""}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>Savings</strong>
        <DataTable
          columns={tbColumns}
          rows={lines.savings}
          loading={false}
          searchable={false}
          emptyText={`No savings yet`}
          exportFileName={`savings`}
          exportable={false}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>DPS</strong>
        <DataTable
          columns={tbColumns_dps}
          rows={lines.dps}
          loading={false}
          searchable={false}
          emptyText={`No dps yet`}
          exportFileName={`dps`}
          exportable={false}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>FDR</strong>
      </FormColumn>
      <FormColumn span={12}>
        <strong>GROUP</strong>
      </FormColumn>
      <FormColumn span={12}>
        <strong>Loans</strong>
      </FormColumn>
      {/* {JSON.stringify(lines)} */}
    </FormGrid>
  );
}
