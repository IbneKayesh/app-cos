import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconEye } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useJLReports } from "@/hooks/useJLReports.js";
import SglBalanceList from "./SglBalanceList.jsx";

export default function JLReportsPage() {
  const {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    handleSLBalance
  } = useJLReports();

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
            <Button size="sm" icon={<IconEye />} onClick={handleSLBalance}>
              Sub-Ledger Balance
            </Button>
          )
        }
      />

      <PageCardBody>
        {pgView === "form" ? (
          <PartyForm values={formData} onChange={handleChange} />
        ) : (
          <SglBalanceList
            rows={listData}
            loading={isBusy}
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
