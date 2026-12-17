import Button from "@/components/Button.jsx";
import CloseAccountDialog from "@/components/CloseAccountDialog.jsx";
import { formatDate, formatMoney } from "@/lib/format.js";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useFdrAccount } from "@/hooks/useFdrAccount.js";
import config from "@/models/fdr-accounts.json";
import FdrAccountForm from "./FdrAccountForm.jsx";
import FdrAccountList from "./FdrAccountList.jsx";
import FdrProfitDialog from "./FdrProfitDialog.jsx";

export default function FdrAccountPage() {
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
    openClose,
    closeClose,
    changeClose,
    submitClose,
    profitTarget,
    profitValues,
    profitSaving,
    openProfit,
    closeProfit,
    changeProfit,
    submitProfit,
  } = useFdrAccount();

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
        {pgView === "form" ? (
          <FdrAccountForm
            values={formData}
            onChange={handleChange}
            members={memberOptions}
            products={productOptions}
            savings={savingOptions}
          />
        ) : (
          <FdrAccountList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onClose={openClose}
            onProfit={openProfit}
          />
        )}
      </PageCardBody>

      {pgView === "form" && (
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

      {profitTarget && (
        <FdrProfitDialog
          target={profitTarget}
          values={profitValues}
          saving={profitSaving}
          onChange={changeProfit}
          onSubmit={submitProfit}
          onClose={closeProfit}
        />
      )}

      {closeTarget && (
        <CloseAccountDialog
          title="Close FDR account"
          showType
          allowPenalty
          details={[
            { label: "FDR No", value: closeTarget.fdr_account_no },
            { label: "Member", value: closeTarget.member_name },
            { label: "Principal", value: formatMoney(closeTarget.principal_amount ?? 0) },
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
