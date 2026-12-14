import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useBranchesCoa } from "@/hooks/useBranchesCoa.js";
import BranchesCoaForm from "./BranchesCoaForm.jsx";
import BranchesCoaList from "./BranchesCoaList.jsx";

export default function BranchesCoaPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    ledgerOptions,
    branchOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useBranchesCoa();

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
          <BranchesCoaForm
            values={formData}
            onChange={handleChange}
            branches={branchOptions}
            ledgers={ledgerOptions}
          />
        ) : (
          <BranchesCoaList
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
