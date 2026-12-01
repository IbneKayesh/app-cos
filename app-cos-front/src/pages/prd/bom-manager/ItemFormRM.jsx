import { useState } from "react";
import { PageSection } from "@/components/PageCard";
import InputText from "@/components/InputText";
import InputLabel from "@/components/InputLabel";
import InputCalendar from "@/components/InputCalendar";
import Dropdown from "@/components/Dropdown";
import Button from "@/components/Button";
import { IconCheck, IconPlus } from "@/icons";

const ItemFormRM = ({
  isBusy,
  readOnly,
  stopEdit,
  formData,
  formErrors,
  onChange,
  onSubmit,
  listItems,
}) => {
  return (
    <div className="page-wrap">
      <PageSection title={["BOM", "RM", "ITEM NAME", "BOM QTY"]}>
        {/* {formData} */}
        <div className="grid">
          <div className="col-span-4">
            <Dropdown
              label="Code"
              clearable
              options={listItems}
              value={formData.FGBOMDTL_ITEMID}
              onChange={(value) => onChange("FGBOMDTL_ITEMID", value)}
              required={true}
              error={formErrors.FGBOMDTL_ITEMID}
              optionValue="OID"
              optionLabel="NAME"
              optionGrid="NAME:Name,GRP_NAME:Group,UNIT_CODE:Unit"
              disabled={readOnly}
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Note"
              value={formData.FGBOMDTL_NARRA}
              onChange={(value) => onChange("FGBOMDTL_NARRA", value)}
              required={true}
              error={formErrors.FGBOMDTL_NARRA}
              placeholder="Enter narration"
            />
          </div>
          <div className="col-span-2">
            <InputText
              label={`Qty (${formData.UNIT_CODE || "Select"})`}
              value={formData.FGBOMDTL_CONSQNTY}
              onChange={(value) => onChange("FGBOMDTL_CONSQNTY", value)}
              required={true}
              error={formErrors.FGBOMDTL_CONSQNTY}
              placeholder="Enter Qty"
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Ratio"
              value={formData.FGBOMDTL_RATIO}
              onChange={(value) => onChange("FGBOMDTL_RATIO", value)}
              required={true}
              error={formErrors.FGBOMDTL_RATIO}
              placeholder="Enter Ratio"
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Rate"
              value={formData.FGBOMDTL_AVGRATE}
              onChange={(value) => onChange("FGBOMDTL_AVGRATE", value)}
              required={true}
              error={formErrors.FGBOMDTL_AVGRATE}
              placeholder="Enter Avg. Rate"
            />
          </div>
        </div>
        <div className="form-actions">
          <Button
            label="Continue"
            icon={<IconCheck />}
            variant="primary"
            aria-label={`Continue ${formData?.PPISUD_ITEMID}`}
            onClick={() => onSubmit("NEXT_ITEM")}
          />
          <Button
            label="Add"
            icon={<IconPlus />}
            variant="success"
            aria-label={`Add ${formData?.PPISUD_ITEMID}`}
            onClick={onSubmit}
          />
        </div>
      </PageSection>
    </div>
  );
};
export default ItemFormRM;
