import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useAccountingPeriod } from "@/hooks/useAccountingPeriod.js";
import config from "@/models/accounting-periods.json";
import AccountingPeriodForm from "./AccountingPeriodForm.jsx";
import AccountingPeriodList from "./AccountingPeriodList.jsx";

export default function AccountingPeriodPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    yearOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    handleClosePeriod,
  } = useAccountingPeriod();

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
          <AccountingPeriodForm
            values={formData}
            onChange={handleChange}
            years={yearOptions}
          />
        ) : (
          <AccountingPeriodList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onClose={handleClosePeriod}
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
    </PageCard>
  );
}
