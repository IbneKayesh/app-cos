import FormGrid, { FormColumn } from "@/components/FormGrid.jsx";
import InputText from "@/components/InputText.jsx";
import DataTable from "@/components/DataTable.jsx";

/** Collection/withdrawal entry form shared by savings and DPS. */
export default function TransactionView({ values, lines }) {
  const tbColumns = [
    { key: "line_no", label: "Line" },
    { key: "chart_of_accounts_name", label: "Ledger" },
    { key: "party_name", label: "Sub Ledger" },
    { key: "description", label: "Note" },
    { key: "debit", label: "Debit", type: "money" },
    { key: "credit", label: "Credit", type: "money" },
  ];

  return (
    <FormGrid>
      {/* {JSON.stringify(lines)} */}
      <FormColumn span={2}>
        <InputText
          label="Journal No (auto)"
          disabled
          placeholder="Select"
          value={values.journal_no ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Journal Date"
          disabled
          placeholder="Select"
          value={values.journal_date ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Journal Type"
          disabled
          placeholder="Select"
          value={values.journal_type ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Source Type"
          disabled
          placeholder="Select"
          value={values.source_type ?? ""}
        />
      </FormColumn>
      <FormColumn span={4}>
        <InputText
          label="Narrations"
          disabled
          placeholder="Select"
          value={values.narration ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Debit"
          disabled
          placeholder="Select"
          value={values.total_debit ?? ""}
        />
      </FormColumn>
      <FormColumn span={2}>
        <InputText
          label="Credit"
          disabled
          placeholder="Select"
          value={values.total_credit ?? ""}
        />
      </FormColumn>
      <FormColumn span={4}>
        <InputText
          label="Society Name"
          disabled
          placeholder="Select"
          value={values.society_name ?? ""}
        />
      </FormColumn>
      <FormColumn span={4}>
        <InputText
          label="Branch Name"
          disabled
          placeholder="Select"
          value={values.branch_name ?? ""}
        />
      </FormColumn>
      <FormColumn span={12}>
        <DataTable
          columns={tbColumns}
          rows={lines}
          loading={false}
          searchable={false}
          emptyText={`No transactions yet`}
          searchPlaceholder="Search journal no or narration..."
          exportFileName={`transactions`}
          exportable={false}
        />
      </FormColumn>
    </FormGrid>
  );
}
