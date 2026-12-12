import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useEmployeeAccount } from "@/hooks/useEmployeeAccount.js";
import config from "@/models/savings-accounts.json";
import EmployeeAccountForm from "./EmployeeAccountForm.jsx";
import EmployeeAccountList from "./EmployeeAccountList.jsx";

export default function EmployeeAccountPage() {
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
  } = useEmployeeAccount();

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
              New account
            </Button>
          )
        }
      />

      <PageCardBody>
        {pgView === "form" ? (
          <EmployeeAccountForm
            values={formData}
            onChange={handleChange}
            members={memberOptions}
            products={productOptions}
          />
        ) : (
          <EmployeeAccountList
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
