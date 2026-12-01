import { useState } from "react";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import { IconEye } from "@/icons";
import { PageSection } from "@/components/PageCard";
import DateRangePicker from "@/components/DateRangePicker";
import InputText from "@/components/InputText";
import Chip from "@/components/Chip";
import { getRelativeDays, getRemainingDays, noOfDays } from "@/utils/datetime";

const BOMList = ({ listData, onSelect, formData, onChange }) => {
  const [selected, setSelected] = useState([]);

  const dtColumns = [
    {
      key: "FGBOM_TEXT",
      header: "BOM No",
      sortable: true,
      body: (row) => {
        const remainingDays = noOfDays(new Date(), row.FGBOM_TODT);
        const remainingText = getRemainingDays(row.FGBOM_TODT);

        return (
          <>
            <Row strong>{row.FGBOM_TEXT}</Row>
            <Row>Created {getRelativeDays(row.FGBOM_TRDT)}</Row>
            <Row>
              <Chip
                label={
                  remainingDays <= 0
                    ? remainingText
                    : `Valid for ${remainingText}`
                }
                variant={remainingDays <= 0 ? "danger" : "default"}
              />
            </Row>
          </>
        );
      },
    },
    {
      key: "SCOMP_NAME",
      header: "Company",
      sortable: true,
      body: (row) => (
        <>
          <Row strong>{row.SCOMP_NAME}</Row>
          <Row>{row.PFLOOR_NAME}</Row>
        </>
      ),
    },
    {
      key: "SPROD_NAME",
      header: "Production",
      sortable: true,
      body: (row) => (
        <>
          <Row>{row.SPROD_NAME}</Row>
          <Row>
            Base Qty: {row.FGBOM_ALTQNTY} {row.SMUNT_SNAM}
          </Row>
        </>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      body: (row) => (
        <Row>
          <Button
            icon={<IconEye />}
            size="sm"
            variant="neutral"
            outlined
            aria-label={`View ${row.OID}`}
            onClick={() => onSelect(row)}
          />
        </Row>
      ),
    },
  ];

  return (
    <PageSection
      title={["BOM", "List"]}
      actions={
        <Chip label={`${listData.length} BOM`} variant="neutral" outlined />
      }
    >
      <div className="grid">
        <div className="col-span-6">
          <DateRangePicker
            value={formData}
            min="2020-01-01"
            max="2050-12-31"
            onChange={(v) => {
              onChange("FT_DATE", v);
            }}
          />
        </div>
        <div className="col-span-2">
          <InputText
            label="BOM No"
            value={formData.FGBOM_TEXT}
            onChange={(value) => onChange("FGBOM_TEXT", value)}
            placeholder="BOM No"
          />
        </div>
      </div>
      <DataTable
        columns={dtColumns}
        rows={listData}
        selectable
        striped
        searchable={true}
        exportable={false}
        selectedKeys={selected}
        onSelectionChange={setSelected}
        pageSize={15}
      />
    </PageSection>
  );
};

export default BOMList;
