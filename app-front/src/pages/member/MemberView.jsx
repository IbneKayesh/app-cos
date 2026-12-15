import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import InputText from "@/components/InputText.jsx";
import DataTable from "@/components/DataTable.jsx";

const SAVINGS_COLUMNS = [
  { key: "savings_account_no", label: "A/C" },
  { key: "opening_date", label: "Open", type: "date" },
  { key: "closing_date", label: "Close", type: "date" },
  { key: "minimum_balance", label: "Minimum", type: "money", align: "right" },
  { key: "opening_deposit", label: "Opening", type: "money", align: "right" },
  { key: "withdrawal_limit", label: "Withdrawal", type: "money", align: "right" },
  { key: "profit_rate", label: "Rate" },
  { key: "profit_calculation_method", label: "Method" },
  { key: "last_profit_calculation_date", label: "Last Calculate", type: "date" },
  { key: "status", label: "Status", badge: true },
];

const DPS_COLUMNS = [
  { key: "dps_account_no", label: "A/C" },
  { key: "installment_amount", label: "Installment", type: "money", align: "right" },
  { key: "frequency", label: "Frequency" },
  { key: "start_date", label: "Start", type: "date" },
  { key: "maturity_date", label: "Maturity", type: "date" },
  { key: "duration", label: "Duration" },
  { key: "duration_unit", label: "D.Unit" },
  { key: "total_installments", label: "Installments" },
  { key: "profit_rate", label: "Profit %" },
  { key: "calculation_method", label: "Method" },
  {
    key: "expected_maturity_amount",
    label: "Expected Maturity",
    type: "money",
    align: "right",
  },
  {
    key: "closing_maturity_amount",
    label: "Maturity",
    type: "money",
    align: "right",
  },
  { key: "status", label: "Status", badge: true },
];

const FDR_COLUMNS = [
  { key: "fdr_account_no", label: "FDR No" },
  { key: "product_name", label: "Product" },
  { key: "principal_amount", label: "Principal", type: "money", align: "right" },
  { key: "profit_rate", label: "Profit %" },
  { key: "start_date", label: "Start", type: "date" },
  { key: "maturity_date", label: "Maturity", type: "date" },
  {
    key: "expected_maturity_amount",
    label: "Maturity Value",
    type: "money",
    align: "right",
  },
  { key: "status", label: "Status", badge: true },
];

const GROUP_COLUMNS = [
  { key: "group_no", label: "Group No" },
  { key: "group_name", label: "Group" },
  { key: "share_value", label: "Share", type: "money", align: "right" },
  { key: "member_count", label: "Members", align: "right" },
  { key: "collected_months", label: "Months Collected", align: "right" },
  { key: "total_deposited", label: "My Deposits", type: "money", align: "right" },
  { key: "won_month", label: "Won" },
  { key: "group_status", label: "Status", badge: true },
];

const LOAN_COLUMNS = [
  { key: "loan_account_no", label: "Loan No" },
  { key: "product_name", label: "Product" },
  { key: "principal_amount", label: "Principal", type: "money", align: "right" },
  { key: "profit_rate", label: "Profit %" },
  { key: "application_date", label: "Applied", type: "date" },
  { key: "disbursement_date", label: "Disbursed", type: "date" },
  { key: "total_installments", label: "Installments", align: "right" },
  {
    key: "outstanding_principal",
    label: "Outstanding",
    type: "money",
    align: "right",
  },
  { key: "status", label: "Status", badge: true },
];

/** Read-only member profile with savings, DPS, FDR, groups and loans. */
export default function MemberView({ values, lines }) {
  const profile = lines ?? {};
  const savings = profile.savings ?? [];
  const dps = profile.dps ?? [];
  const fdr = profile.fdr ?? [];
  const groups = profile.groups ?? [];
  const loans = profile.loans ?? [];

  return (
    <FormGrid>
      <FormColumn span={2}>
        <InputText label="Member No" disabled value={values.member_no ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Member Group" disabled value={values.member_group ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Member Role" disabled value={values.member_role ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Name (EN)" disabled value={values.name_en ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Name (BN)" disabled value={values.name_bn ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Father" disabled value={values.father_name ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Mother" disabled value={values.mother_name ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Spouse Name" disabled value={values.spouse_name ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Gender" disabled value={values.gender ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="DOB" disabled value={values.date_of_birth ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="NID" disabled value={values.nid_number ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Birth Certificate No"
          disabled
          value={values.birth_certificate_no ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Phone" disabled value={values.phone ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Email" disabled value={values.email ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Occupation" disabled value={values.occupation ?? ""} />
      </FormColumn>
      <FormColumn span={6}>
        <InputText label="Present Address" disabled value={values.present_address ?? ""} />
      </FormColumn>
      <FormColumn span={4}>
        <InputText
          label="Permanent Address"
          disabled
          value={values.permanent_address ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Photo" disabled value={values.photo_path ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Join Date" disabled value={values.joining_date ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Share Count" disabled value={values.share_count ?? ""} />
      </FormColumn>
      <FormColumn span={2}>
        <InputText label="Status" disabled value={values.status ?? ""} />
      </FormColumn>

      <FormColumn span={12}>
        <strong>Savings</strong>
        <DataTable
          columns={SAVINGS_COLUMNS}
          rows={savings}
          loading={false}
          searchable={false}
          emptyText="No savings yet"
          exportable={false}
          paginate={false}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>DPS</strong>
        <DataTable
          columns={DPS_COLUMNS}
          rows={dps}
          loading={false}
          searchable={false}
          emptyText="No DPS yet"
          exportable={false}
          paginate={false}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>FDR</strong>
        <DataTable
          columns={FDR_COLUMNS}
          rows={fdr}
          loading={false}
          searchable={false}
          emptyText="No FDR accounts yet"
          exportable={false}
          paginate={false}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>Groups</strong>
        <DataTable
          columns={GROUP_COLUMNS}
          rows={groups}
          loading={false}
          searchable={false}
          emptyText="Not a member of any group yet"
          exportable={false}
          paginate={false}
        />
      </FormColumn>
      <FormColumn span={12}>
        <strong>Loans</strong>
        <DataTable
          columns={LOAN_COLUMNS}
          rows={loans}
          loading={false}
          searchable={false}
          emptyText="No loans yet"
          exportable={false}
          paginate={false}
        />
      </FormColumn>
    </FormGrid>
  );
}
