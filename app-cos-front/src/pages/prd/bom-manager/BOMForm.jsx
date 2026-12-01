import { PageSection } from "@/components/PageCard";
import InputText from "@/components/InputText";
import InputLabel from "@/components/InputLabel";
import InputCalendar from "@/components/InputCalendar";
import Dropdown from "@/components/Dropdown";
import InputTime from "@/components/InputTime";
import { formatCalendarDate } from "@/utils/datetime";
import Chip from "@/components/Chip";

const BOMForm = ({
  isBusy,
  readOnly,
  stopEdit,
  formData,
  formErrors,
  onChange,
  listCompany,
  listFloors,
  listBOMItems,
}) => {
  return (
    <div className="page-wrap">
      {/* Trail title: "Central warehouse › MRQ-1042" (blank parts are skipped). */}
      <PageSection
        title={[
          `${formData?.SCOMP_NAME || "Company"}`,
          `${formData?.PFLOOR_NAME || "Process Floor"}`,
          `${formatCalendarDate(formData?.FGBOM_TRDT) || "BOM Date"}`,
          `${formData?.FGBOM_TEXT || "BOM No"}`,
        ]}
      >
        {/* {JSON.stringify(formData)} */}
        <div className="grid">
          <div className="col-span-2">
            <InputLabel
              label="BOM No"
              value={formData.FGBOM_TEXT}
              placeholder="Auto Generate"
            />
          </div>
          <div className="col-span-2">
            <InputLabel
              label="BOM Date"
              value={formatCalendarDate(formData.FGBOM_TRDT)}
              placeholder="Current Date"
            />
          </div>
          <div className="col-span-4">
            <Dropdown
              label="Company"
              clearable
              options={listCompany}
              value={formData.FGBOM_SCOMP}
              onChange={(value) => onChange("FGBOM_SCOMP", value)}
              required={true}
              error={formErrors.FGBOM_SCOMP}
              optionValue="OID"
              optionLabel="SCOMP_NAME"
              optionGrid="SCOMP_NAME:Name,SCOMP_TEXT:Company Text"
              disabled={stopEdit || readOnly}
            />
          </div>
          <div className="col-span-4">
            <Dropdown
              label="Process Floor"
              clearable
              options={listFloors}
              value={formData.FGBOM_PFLOOR}
              onChange={(value) => onChange("FGBOM_PFLOOR", value)}
              required={true}
              error={formErrors.FGBOM_PFLOOR}
              optionValue="OID"
              optionLabel="PFLOOR_NAME"
              disabled={stopEdit || readOnly}
            />
          </div>
        </div>
      </PageSection>

      <PageSection title={["BOM Item", "Input", "Qty & Validity"]}
      actions={<Chip label={`${formData.FGBOM_ALTQNTY} ${formData.SMUNT_SNAM || ""}`} variant="neutral" outlined />}
      >
        {/* {JSON.stringify(formData)} */}
        <div className="grid">          
          <div className="col-span-4">
            <Dropdown
              label="BOM Item"
              clearable
              options={listBOMItems}
              value={formData.FGBOM_SPROD}
              onChange={(value) => onChange("FGBOM_SPROD", value)}
              required={true}
              error={formErrors.FGBOM_SPROD}
              optionValue="OID"
              optionLabel="NAME"
              optionGrid="NAME:Name,SMUNT_SNAM:Unit"
              disabled={stopEdit || readOnly}
            />
          </div>
          <div className="col-span-2">
            <InputText
              label={`BOM Qty (${formData.SMUNT_SNAM || "Select"})`}
              value={formData.FGBOM_ALTQNTY}
              onChange={(value) => onChange("FGBOM_ALTQNTY", value)}
              required={true}
              error={formErrors.FGBOM_ALTQNTY}
              disabled={stopEdit || readOnly}
            />
          </div>
          <div className="col-span-2">
            <InputCalendar
              label="From Date"
              value={formatCalendarDate(formData.FGBOM_FRMDT)}
              onChange={(value) => onChange("FGBOM_FRMDT", value)}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>
          <div className="col-span-2">
            <InputCalendar
              label="Validity End Date"
              value={formatCalendarDate(formData.FGBOM_TODT)}
              onChange={(value) => onChange("FGBOM_TODT", value)}
              //min={new Date().toISOString().split("T")[0]}
              min={formatCalendarDate(formData.FGBOM_FRMDT)}
            />
          </div>
          <div className="col-span-2">
            <InputText
              label="Total Minutes"
              value={formData.FGBOM_TOTMIN}
              onChange={(value) => onChange("FGBOM_TOTMIN", value)}
              required={true}
              error={formErrors.FGBOM_TOTMIN}
              disabled={readOnly}
            />
          </div>
          <div className="col-span-6"></div>
        </div>
      </PageSection>
    </div>
  );
};
export default BOMForm;
