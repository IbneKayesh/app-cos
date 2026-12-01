import { useState } from "react";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import { IconCopy, IconHome, IconTrash } from "@/icons";
import { PageSection } from "@/components/PageCard";
import Chip from "@/components/Chip";

const ItemListFOH = ({ listData, onRemove }) => {
  const [selected, setSelected] = useState([]);

  const dtColumns = [
    { key: "OVERHEAD_NAME", header: "Name", sortable: true },
    { key: "OVERHEAD_NARRA", header: "Narration", sortable: true },
    {
      key: "OVERHEAD_HOUR",
      header: "BOM",
      sortable: true,
      body: (row) => (
        <Row>
          {row.OVERHEAD_HOUR} {row.ITMUNIT_NAME}
        </Row>
      ),
      footer: (rows) => (
        <span>
          Total: {rows.reduce((sum, row) => sum + Number(row.OVERHEAD_HOUR), 0)}
        </span>
      ),
    },
    {
      key: "OVERHEAD_RATIO",
      header: "Ratio%",
      align: "right",
      sortable: true,
    },
    {
      key: "OVERHEAD_RATE",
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
      title={["Factory Overhead", "Input"]}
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

export default ItemListFOH;
