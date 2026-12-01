import Button from "@/components/Button";
import {
  IconPlus,
  IconSave,
  IconClose,
  IconArrowLeft,
  IconEdit,
  IconSearch,
  IconPrinter,
} from "@/icons";
import PageCard, {
  PageCardHeader,
  PageCardTitle,
  PageCardActions,
  PageCardBody,
} from "@/components/PageCard";
import Breadcrumb from "@/components/Breadcrumb";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody } from "@/components/Modal";
import useBomManager from "@/hooks/prd/useBomManager";
import BOMForm from "./BOMForm";
import ItemListRM from "./ItemListRM";
import ItemListFOH from "./ItemListFOH";
import ItemFormRM from "./ItemFormRM";
import ItemFormFOH from "./ItemFormFOH";
import ItemFormSFG from "./ItemFormSFG";
import BOMList from "./BOMList";
import ItemListSFG from "./ItemListSFG";
import { PrintModal } from "@/components/print";

/**
 * HomePage — landing page inside the app shell.
 */
const BomManagerPage = () => {
  const {
    isBusy,
    pgView,
    pgName,
    readOnly,
    stopEdit,
    listData,
    formData,
    listDataItem,
    formDataItem,
    formErrors,
    //others
    listCompany,
    listFloors,
    listUnits,
    listBOMItems,
    listRMItems,
    listFOHItems,
    listSFGItems,
    listItemsRM,
    listItemsFOH,
    listItemsSFG,
    formDataSearch,
    formDataItemRM,
    formDataItemFOH,
    formDataItemSFG,
    handleChange,
    handleEdit,
    handleAddNew,
    handleCancel,
    handleSubmit,
    handleFind,
    handleChangeSearch,
    //item
    handleAddItemRM,
    handleChangeItemRM,
    handleSubmitItemRM,
    handleDeleteItemRM,

    handleAddItemFOH,
    handleChangeItemFOH,
    handleSubmitItemFOH,
    handleDeleteItemFOH,

    handleAddItemSFG,
    handleChangeItemSFG,
    handleSubmitItemSFG,
    handleDeleteItemSFG,

    //modal
    showModal,
    modalTitle,
    handleShowModal,
    handleHideModal,
    //print
    formDataPrint,
    showPrint,
    handlePrintShow,
    handlePrintHide,
  } = useBomManager();
  return (
    <div className="stack">
      <Breadcrumb
        items={[
          { label: "Home", to: "/" },
          { label: "Production" },
          { label: "Setup" },
          { label: "BOM" },
        ]}
      />
      <PageCard>
        <PageCardHeader>
          <PageCardTitle
            title={pgName}
            subtitle={"Bill of Materials"}
          ></PageCardTitle>
          <PageCardActions>
            {pgView === "SYS_VW_LST_1" && (
              <Button
                label="Find"
                icon={<IconSearch />}
                variant="primary"
                onClick={handleFind}
              />
            )}
            {pgView === "SYS_VW_LST_1" && (
              <Button
                label="Add New"
                icon={<IconPlus />}
                variant="primary"
                onClick={handleAddNew}
              />
            )}
            {/* {pgView === "SYS_VW_FRM_1" && (
              <Button
                label="Batch List"
                icon={<IconArrowLeft />}
                variant="info"
                onClick={handleBackToPrList}
              />
            )} */}
            {pgView === "SYS_VW_FRM_1" && (
              <Button
                label="Add Raw Materials"
                icon={<IconPlus />}
                variant="info"
                onClick={handleAddItemRM}
                className={formData?.OID && "d-none"}
                rounded
              />
            )}
            {pgView === "SYS_VW_FRM_1" && (
              <Button
                label="Add Factory Overhead"
                icon={<IconPlus />}
                variant="info"
                onClick={handleAddItemFOH}
                className={formData?.OID && "d-none"}
                rounded
              />
            )}
            {pgView === "SYS_VW_FRM_1" && (
              <Button
                label="Add Semi Finished Goods"
                icon={<IconPlus />}
                variant="info"
                onClick={handleAddItemSFG}
                className={formData?.OID && "d-none"}
                rounded
              />
            )}
            {pgView === "SYS_VW_FRM_1" && (
              <Button
                label="Close"
                icon={<IconClose />}
                variant="secondary"
                onClick={handleCancel}
              />
            )}
            {pgView === "SYS_VW_FRM_1" && (
              <Button
                label="Submit"
                icon={<IconSave />}
                variant="success"
                onClick={handleSubmit}
                disabled={readOnly}
              />
            )}
          </PageCardActions>
        </PageCardHeader>
        <PageCardBody>
          {/* {JSON.stringify(formData)} */}
          {pgView === "SYS_VW_LST_1" && (
            <BOMList
              listData={listData}
              onSelect={handleEdit}
              formData={formDataSearch}
              onChange={handleChangeSearch}
            />
          )}
          {pgView === "SYS_VW_FRM_1" && (
            <BOMForm
              isBusy={isBusy}
              readOnly={readOnly}
              stopEdit={stopEdit}
              formData={formData}
              formErrors={formErrors}
              onChange={handleChange}
              listCompany={listCompany}
              listFloors={listFloors}
              listBOMItems={listBOMItems}
            />
          )}
          {pgView === "SYS_VW_FRM_1" && listItemsRM.length > 0 && (
            <ItemListRM
              readOnly={readOnly}
              listData={listItemsRM}
              onRemove={handleDeleteItemRM}
            />
          )}
          {pgView === "SYS_VW_FRM_1" && listItemsRM.length === 0 && (
            <EmptyState
              title="Add Raw Materials"
              description={""}
              action={
                <Button
                  label="Add"
                  icon={<IconPlus />}
                  variant="info"
                  onClick={handleAddItemRM}
                />
              }
            />
          )}
          {pgView === "SYS_VW_FRM_1" && listItemsFOH.length > 0 && (
            <ItemListFOH
              readOnly={readOnly}
              listData={listItemsFOH}
              onRemove={handleDeleteItemFOH}
            />
          )}
          {pgView === "SYS_VW_FRM_1" && listItemsSFG.length > 0 && (
            <ItemListSFG
              readOnly={readOnly}
              listData={listItemsSFG}
              onRemove={handleDeleteItemSFG}
            />
          )}

          {/* Single Modal for all child form */}
          <Modal
            open={showModal.show}
            onClose={handleHideModal}
            size="xl"
            icons={<IconEdit size={16} />}
            title={modalTitle.title}
            subtitle={modalTitle.subTitle}
            variants="info"
            autoclose={false}
          >
            <ModalBody>
              {showModal.modal === "ITEM_RM" && (
                <ItemFormRM
                  isBusy={isBusy}
                  readOnly={readOnly}
                  stopEdit={stopEdit}
                  formData={formDataItemRM}
                  formErrors={formErrors}
                  onChange={handleChangeItemRM}
                  onSubmit={handleSubmitItemRM}
                  listItems={listRMItems}
                />
              )}
              {showModal.modal === "ITEM_FOH" && (
                <ItemFormFOH
                  isBusy={isBusy}
                  readOnly={readOnly}
                  stopEdit={stopEdit}
                  formData={formDataItemFOH}
                  formErrors={formErrors}
                  onChange={handleChangeItemFOH}
                  onSubmit={handleSubmitItemFOH}
                  listItems={listFOHItems}
                  listUnits={listUnits}
                />
              )}
              {showModal.modal === "ITEM_SFG" && (
                <ItemFormSFG
                  isBusy={isBusy}
                  readOnly={readOnly}
                  stopEdit={stopEdit}
                  formData={formDataItemSFG}
                  formErrors={formErrors}
                  onChange={handleChangeItemSFG}
                  onSubmit={handleSubmitItemSFG}
                  listItems={listSFGItems}
                />
              )}
            </ModalBody>
          </Modal>
        </PageCardBody>
      </PageCard>
    </div>
  );
};

export default BomManagerPage;
