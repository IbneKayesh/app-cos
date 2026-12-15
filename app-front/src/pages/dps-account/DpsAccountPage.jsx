import { useState } from "react";
import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useDpsAccount } from "@/hooks/useDpsAccount.js";
import DpsAccountForm from "./DpsAccountForm.jsx";
import DpsAccountList from "./DpsAccountList.jsx";
import DpsAccountSchedule from "./DpsAccountSchedule.jsx";
import DpsAccountView from "./DpsAccountView.jsx";

export default function DpsAccountPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    memberOptions,
    productOptions,
    savingOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    //schedules
    schedules,
    handleSchedules,
    handleCollection,
  } = useDpsAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          pgView === "form" ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={handleClose}
            >
              Back to list
            </Button>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={handleCreate}>
              Add new
            </Button>
          )
        }
      />

      <PageCardBody>
        {pgView === "form" && schedules.length === 0 ? (
          <DpsAccountForm
            values={formData}
            onChange={handleChange}
            members={memberOptions}
            products={productOptions}
            savings={savingOptions}
          />
        ) : pgView === "form" && schedules.length > 0 ? (
          <DpsAccountView values={formData} />
        ) : (
          <DpsAccountList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onSchedules={handleSchedules}
          />
        )}
      </PageCardBody>

      {pgView === "form" && schedules.length === 0 && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={handleClose}>
                Close
              </Button>
              <Button
                icon={<IconCheck />}
                onClick={handleSubmit}
                disabled={isBusy}
              >
                {isBusy ? "Saving..." : formData.id ? "Save changes" : "Create"}
              </Button>
            </>
          }
        />
      )}

      {pgView === "form" && schedules.length > 0 && (
        <DpsAccountSchedule
          rows={schedules}
          loading={isBusy}
          onCollection={handleCollection}
        />
      )}
    </PageCard>
  );
}
