import { Link } from "react-router-dom";
import Button from "@/components/Button.jsx";
import { IconCheck, IconArrowLeft, IconPlus } from "@/icons/index.jsx";
import PageCard, {
  PageCardBody,
  PageCardFooter,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { useMember } from "@/hooks/useMember.js";
import config from "@/models/members.json";
import MemberForm from "./MemberForm.jsx";
import MemberList from "./MemberList.jsx";
import MemberView from "./MemberView.jsx";

export default function MemberPage() {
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
    listDataProfile,
    totals,
    handleProfile,
  } = useMember();

  return (
    <PageCard>
      <PageCardHeader
        title={pgName.title}
        subtitle={pgName.subtitle}
        actions={
          pgView === "form" || pgView === "profile" ? (
            <>
              {pgView === "profile" && formData?.id && (
                <Link
                  className="btn btn-secondary btn-sm"
                  to={`/members/${formData.id}/statement`}
                >
                  Statement
                </Link>
              )}
              <Button
                variant="secondary"
                size="sm"
                icon={<IconArrowLeft />}
                onClick={handleClose}
              >
                Back to list
              </Button>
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
          <MemberForm values={formData} onChange={handleChange} />
        ) : pgView === "profile" ? (
          <MemberView
            values={formData}
            lines={listDataProfile}
            totals={totals}
          />
        ) : (
          <MemberList
            rows={listData}
            loading={isBusy}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onProfile={handleProfile}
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
