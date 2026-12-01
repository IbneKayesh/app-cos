import { useState } from "react";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import { IconCopy, IconHome, IconTrash } from "@/icons";
import { PageSection } from "@/components/PageCard";
import Chip from "@/components/Chip";

const ItemListSFG = ({ listData, onRemove }) => {
  const [selected, setSelected] = useState([]);

  const dtColumns = [
    {
      key: "BOMOUTPUT_SPROD_NAME",
      header: "Name",
      sortable: true,
      body: (row) => (
        <Row>
          {row.BOMOUTPUT_SPROD_NAME} - {row.BOMOUTPUT_SPROD_TEXT}
        </Row>
      ),
    },
    { key: "BOMOUTPUT_NOTE", header: "Narration", sortable: true },
    {
      key: "BOMOUTPUT_OUTQNTY",
      header: "BOM",
      sortable: true,
      body: (row) => (
        <Row>
          {row.BOMOUTPUT_OUTQNTY} {row.BOMOUTPUT_SMUNT_NAME}
        </Row>
      ),
      footer: (rows) => (
        <span>
          Total:{" "}
          {rows.reduce((sum, row) => sum + Number(row.BOMOUTPUT_OUTQNTY), 0)}
        </span>
      ),
    },
    {
      key: "BOMOUTPUT_RATIO",
      header: "Ratio%",
      align: "right",
      sortable: true,
    },
    {
      key: "BOMOUTPUT_AVGRATE",
      header: "Avg. Rate",
      align: "right",
      sortable: true,
    },
    {
      key: "BOMOUTPUT_TYPE",
      header: "Output Type",
      align: "center",
      sortable: true,
    },
    {
      key: "actions",
      header: "Actions",
      body: (row) => (
        <Row>
          <Button
            icon={<IconTrash />}
            size="sm"
            variant="neutral"
            outlined
            aria-label={`Remove ${row.OID}`}
            onClick={() => onRemove(row)}
            disabled={row.OID !== "-"}
          />
        </Row>
      ),
    },
  ];

  return (
    <PageSection
      title={["Semi-Finished Goods", "Output", "Estimated"]}
      actions={
        <Chip label={`${listData.length} Items`} variant="neutral" outlined />
      }
    >
      {/* {JSON.stringify(listData)} */}
      <DataTable
        columns={dtColumns}
        rows={listData}
        selectable={false}
        striped
        searchable={false}
        exportable={false}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        pageSize={15}
      />
    </PageSection>
  );
};

export default ItemListSFG;
