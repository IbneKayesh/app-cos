import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useParty } from "@/hooks/useParty.js";
import PartyForm from "./PartyForm.jsx";
import PartyList from "./PartyList.jsx";

export default function PartyPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    ledgersOptions,
    subLedgersOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  } = useParty();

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
          <PartyForm
            values={formData}
            onChange={handleChange}
            ledgers={ledgersOptions}
            subLedgers={subLedgersOptions}
          />
        ) : (
          <PartyList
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
