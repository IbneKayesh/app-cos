import { useState } from "react";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import { IconCopy, IconHome, IconTrash } from "@/icons";
import { PageSection } from "@/components/PageCard";
import Chip from "@/components/Chip";

const ItemListRM = ({ listData, onRemove }) => {
  const [selected, setSelected] = useState([]);

  const dtColumns = [
    { key: "FGBOMDTL_ITEMNAME", header: "Name", sortable: true },
    { key: "FGBOMDTL_NARRA", header: "Narration", sortable: true },
    {
      key: "FGBOMDTL_CONSQNTY",
      header: "BOM",
      sortable: true,
      body: (row) => (
        <Row>
          {row.FGBOMDTL_CONSQNTY} {row.FGBOMDTL_UNITNAME}
        </Row>
      ),
      footer: (rows) => (
        <span>
          Total:{" "}
          {rows.reduce((sum, row) => sum + Number(row.FGBOMDTL_CONSQNTY), 0)}
        </span>
      ),
    },
    {
      key: "FGBOMDTL_RATIO",
      header: "Ratio%",
      align: "right",
      sortable: true,
    },
    {
      key: "FGBOMDTL_AVGRATE",
      header: "Avg. Rate",
      align: "right",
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
      title={["Raw Materials", "Input"]}
      actions={<Chip label={`${listData.length} Items`} variant="neutral" outlined />}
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

export default ItemListRM;
