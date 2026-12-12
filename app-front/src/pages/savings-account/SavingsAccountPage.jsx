import Button from "@/components/Button.jsx";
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
    memberOptions,
    productOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    handleCreateLedger,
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
              New savings
            </Button>
          )
        }
      />

      <PageCardBody>
        {pgView === "form" ? (
          <SavingsAccountForm
            values={formData}
            onChange={handleChange}
            members={memberOptions}
            products={productOptions}
          />
        ) : (
          <SavingsAccountList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </PageCardBody>

      {pgView === "form" && (
        <PageCardFooter
          right={
            <>
              <Button variant="secondary" onClick={handleClose}>
                Cancel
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
    </PageCard>
  );
}
