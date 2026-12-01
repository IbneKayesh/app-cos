import { useState } from "react";
import { PageSection } from "@/components/PageCard";
import InputText from "@/components/InputText";
import InputLabel from "@/components/InputLabel";
import InputCalendar from "@/components/InputCalendar";
import Dropdown from "@/components/Dropdown";
import Button from "@/components/Button";
import { IconCheck, IconPlus } from "@/icons";

const ItemFormSFG = ({
  isBusy,
  readOnly,
  stopEdit,
  formData,
  formErrors,
  onChange,
  onSubmit,
  listItems,
}) => {
  const BOMOUTPUT_TYPE_List = [
    { NAME: "MAIN-PRODUCT", VALUE: "MAIN-PRODUCT" },
    { NAME: "BY-PRODUCT", VALUE: "BY-PRODUCT" },
    { NAME: "WASTAGE-PRODUCT", VALUE: "WASTAGE-PRODUCT" },
  ];
  return (
    <div className="page-wrap">
      <PageSection title={["BOM", "SFG", "ITEM NAME", "BOM QTY"]}>
        {/* {JSON.stringify(formData)} */}
        <div className="grid">
          <div className="col-span-6">
            <Dropdown
              label="Code"
              clearable
              options={listItems}
              value={formData.BOMOUTPUT_SPROD}
              onChange={(value) => onChange("BOMOUTPUT_SPROD", value)}
              required={true}
              error={formErrors.BOMOUTPUT_SPROD}
              optionValue="OID"
              optionLabel="NAME"
              disabled={readOnly}
            />
          </div>
          <div className="col-span-6">
            <InputText
              label="Note"
              value={formData.BOMOUTPUT_NOTE}
              onChange={(value) => onChange("BOMOUTPUT_NOTE", value)}
              required={true}
              error={formErrors.BOMOUTPUT_NOTE}
              placeholder="Enter narration"
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Qty"
              value={formData.BOMOUTPUT_OUTQNTY}
              onChange={(value) => onChange("BOMOUTPUT_OUTQNTY", value)}
              required={true}
              error={formErrors.BOMOUTPUT_OUTQNTY}
              placeholder="Enter Qty"
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Ratio"
              value={formData.BOMOUTPUT_RATIO}
              onChange={(value) => onChange("BOMOUTPUT_RATIO", value)}
              required={true}
              error={formErrors.BOMOUTPUT_RATIO}
              placeholder="Enter Ratio"
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Rate"
              value={formData.BOMOUTPUT_AVGRATE}
              onChange={(value) => onChange("BOMOUTPUT_AVGRATE", value)}
              required={true}
              error={formErrors.BOMOUTPUT_AVGRATE}
              placeholder="Enter Avg. Rate"
            />
          </div>          
          <div className="col-span-6">
            <Dropdown
              label="Output Type"
              clearable
              options={BOMOUTPUT_TYPE_List}
              value={formData.BOMOUTPUT_TYPE}
              onChange={(value) => onChange("BOMOUTPUT_TYPE", value)}
              required={true}
              error={formErrors.BOMOUTPUT_TYPE}
              optionValue="VALUE"
              optionLabel="NAME"
              disabled={readOnly}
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
export default ItemFormSFG;
