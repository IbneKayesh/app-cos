import Button from "@/components/Button.jsx";
import CloseAccountDialog from "@/components/CloseAccountDialog.jsx";
import { formatMoney } from "@/lib/format.js";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useSavingsAccount } from "@/hooks/useSavingsAccount.js";
import SavingsAccountForm from "./SavingsAccountForm.jsx";
import SavingsAccountList from "./SavingsAccountList.jsx";

export default function SavingsAccountPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    banksOptions,
    membersOptions,
    chartsOptions,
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
    handleCreateLedger,
    openClose,
    closeClose,
    changeClose,
    submitClose,
  } = useSavingsAccount();

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          pgView === "form" ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                icon={<IconArrowLeft />}
                onClick={handleClose}
              >
                Back to list
              </Button>
              {formData.id && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<IconPlus />}
                  onClick={handleCreateLedger}
                >
                  Create Ledger
                </Button>
              )}
            </>
          ) : (
            <Button size="sm" icon={<IconPlus />} onClick={handleCreate}>
              Add new
            </Button>
          )
        }
      />

      <PageCardBody>
        {pgView === "form" ? (
          <SavingsAccountForm
            values={formData}
            onChange={handleChange}
            banks={banksOptions}
            members={membersOptions}
            charts={chartsOptions}
          />
        ) : (
          <SavingsAccountList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onClose={openClose}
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

      {closeTarget && (
        <CloseAccountDialog
          title="Close savings account"
          details={[
            { label: "Account No", value: closeTarget.savings_account_no },
            { label: "Member", value: closeTarget.member_name },
            {
              label: "Current Balance",
              value: formatMoney(closeTarget.balance ?? 0),
            },
          ]}
          values={closeValues}
          cashAccounts={cashAccounts}
          saving={closeSaving}
          onChange={changeClose}
          onSubmit={submitClose}
          onClose={closeClose}
        />
      )}
    </PageCard>
  );
}
