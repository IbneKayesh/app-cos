import Button from "@/components/Button.jsx";
import { IconArrowLeft, IconCheck, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useEmployeeTransactions } from "@/hooks/useEmployeeTransactions.js";
import TransactionForm from "./TransactionForm.jsx";
import TransactionList from "./TransactionList.jsx";
import TransactionView from "./TransactionView.jsx";

/** Transaction entry and history page for one product kind. */
export default function EmployeeTransactionsPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    parties_a,
    parties_b,
    formDataItems,
    handleClose,
    handleCreate,
    handleView,
    handleChange,
    handleSubmit,
  } = useEmployeeTransactions();

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          pgView === "form" || pgView === "view" ? (
            <Button
              variant="secondary"
              size="sm"
              icon={<IconArrowLeft />}
              onClick={handleClose}
            >
              Back to list
            </Button>
          ) : (
            <>
              <Button size="sm" icon={<IconPlus />} onClick={handleCreate}>
                Add new
              </Button>
            </>
          )
        }
      />
      <PageCardBody>
        {pgView === "form" ? (
          <TransactionForm
            values={formData}
            onChange={handleChange}
            parties_a={parties_a}
            parties_b={parties_b}
          />
        ) : pgView === "view" ? (
          <TransactionView values={formData} lines={formDataItems} />
        ) : (
          <TransactionList
            rows={listData}
            loading={isBusy}
            onView={handleView}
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
                {isBusy ? "Saving..." : "Create"}
              </Button>
            </>
          }
        />
      )}
    </PageCard>
  );
}
