import { useState } from "react";
import { PageSection } from "@/components/PageCard";
import InputText from "@/components/InputText";
import InputLabel from "@/components/InputLabel";
import InputCalendar from "@/components/InputCalendar";
import Dropdown from "@/components/Dropdown";
import Button from "@/components/Button";
import { IconCheck, IconPlus } from "@/icons";

const ItemFormFOH = ({
  isBusy,
  readOnly,
  stopEdit,
  formData,
  formErrors,
  onChange,
  onSubmit,
  listItems,
  listUnits,
}) => {
  return (
    <div className="page-wrap">
      <PageSection title={["BOM", "FOH", "ITEM NAME", "BOM QTY"]}>
        {/* {JSON.stringify(formData)} */}
        <div className="grid">
          <div className="col-span-4">
            <Dropdown
              label="Code"
              clearable
              options={listItems}
              value={formData.OVERHEAD_MANOVHD}
              onChange={(value) => onChange("OVERHEAD_MANOVHD", value)}
              required={true}
              error={formErrors.OVERHEAD_MANOVHD}
              optionValue="OID"
              optionLabel="NAME"
              disabled={readOnly}
            />
          </div>
          <div className="col-span-8">
            <InputText
              label="Note"
              value={formData.OVERHEAD_NARRA}
              onChange={(value) => onChange("OVERHEAD_NARRA", value)}
              required={true}
              error={formErrors.OVERHEAD_NARRA}
              placeholder="Enter narration"
            />
          </div>
          <div className="col-span-3">
            <Dropdown
              label="Unit"
              clearable
              options={listUnits}
              value={formData.OVERHEAD_ITMUNIT}
              onChange={(value) => onChange("OVERHEAD_ITMUNIT", value)}
              required={true}
              error={formErrors.OVERHEAD_ITMUNIT}
              optionValue="OID"
              optionLabel="NAME"
              disabled={readOnly}
            />
          </div>
          <div className="col-span-3">
            <InputText
              label="Qty"
              value={formData.OVERHEAD_HOUR}
              onChange={(value) => onChange("OVERHEAD_HOUR", value)}
              required={true}
              error={formErrors.OVERHEAD_HOUR}
              placeholder="Enter Qty"
            />
          </div>
          <div className="col-span-3">
            <InputText
              label="Ratio"
              value={formData.OVERHEAD_RATIO}
              onChange={(value) => onChange("OVERHEAD_RATIO", value)}
              required={true}
              error={formErrors.OVERHEAD_RATIO}
              placeholder="Enter Ratio"
            />
          </div>
          <div className="col-span-3">
            <InputText
              label="Rate"
              value={formData.OVERHEAD_RATE}
              onChange={(value) => onChange("OVERHEAD_RATE", value)}
              required={true}
              error={formErrors.OVERHEAD_RATE}
              placeholder="Enter Avg. Rate"
            />
          </div>
        </div>
        <div className="form-actions">
          <Button
            label="Continue"
            icon={<IconCheck />}
            variant="primary"
            aria-label={`Continue ${formData?.OVERHEAD_MANOVHD}`}
            onClick={() => onSubmit("NEXT_ITEM")}
          />
          <Button
            label="Add"
            icon={<IconPlus />}
            variant="success"
            aria-label={`Add ${formData?.OVERHEAD_MANOVHD}`}
            onClick={onSubmit}
          />
        </div>
      </PageSection>
    </div>
  );
};
export default ItemFormFOH;
