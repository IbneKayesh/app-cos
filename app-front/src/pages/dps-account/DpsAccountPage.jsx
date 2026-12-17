import { useState } from "react";
import Button from "@/components/Button.jsx";
import CloseAccountDialog from "@/components/CloseAccountDialog.jsx";
import { formatDate, formatMoney } from "@/lib/format.js";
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
    cashAccounts,
    closeTarget,
    closeValues,
    closeSaving,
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
    openClose,
    closeClose,
    changeClose,
    submitClose,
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
            onClose={openClose}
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

      {closeTarget && (
        <CloseAccountDialog
          title="Close DPS account"
          showType
          details={[
            { label: "Account No", value: closeTarget.dps_account_no },
            { label: "Member", value: closeTarget.member_name },
            { label: "Deposited", value: formatMoney(closeTarget.deposited_amount ?? 0) },
            { label: "Maturity Date", value: formatDate(closeTarget.maturity_date) },
            {
              label: "Maturity Value",
              value: formatMoney(
                closeTarget.closing_maturity_amount ?? closeTarget.expected_maturity_amount ?? 0,
              ),
            },
          ]}
          values={closeValues}
          cashAccounts={cashAccounts}
          linkedSavings={closeTarget.savings_account_no}
          saving={closeSaving}
          onChange={changeClose}
          onSubmit={submitClose}
          onClose={closeClose}
        />
      )}
    </PageCard>
  );
}
