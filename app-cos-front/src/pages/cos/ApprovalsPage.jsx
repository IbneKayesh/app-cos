import { useMemo, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputTextArea from "@/components/InputTextArea";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPost } from "@/utils/api";
import { formatDate, statusVariant, titleCase } from "@/lib/format";

const STATUSES = [
  { label: "All statuses", value: "" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
  { label: "Returned", value: "returned" },
];

const DECISIONS = [
  { label: "Approve", value: "approved" },
  { label: "Reject", value: "rejected" },
  { label: "Return for changes", value: "returned" },
];

const ApprovalsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const [status, setStatus] = useState("pending");
  const path = status ? `approvals/requests?status=${status}` : "approvals/requests";
  const { data: requests, loading, error, reload } = useApiData(path, []);

  const [action, setAction] = useState(null);
  const [decision, setDecision] = useState("approved");
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  const pendingCount = useMemo(
    () => (requests || []).filter((row) => row.status === "pending").length,
    [requests],
  );

  const openAction = (request) => {
    setAction(request);
    setDecision("approved");
    setRemarks("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiPost(`approvals/requests/${action.id}/actions`, {
        decision,
        remarks: remarks.trim() || undefined,
      });
      showToast(`Request ${decision}`, { detail: action.workflow_name, variant: decision === "approved" ? "success" : "warning" });
      setAction(null);
      await reload();
    } catch (err) {
      showToast("Could not action request", { detail: err.message, variant: "danger" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Approvals" }]} />
      <PageCard
        title="Approval inbox"
        subtitle="Generic workflow requests across modules and amount bands"
        actions={<span className="text-muted">{pendingCount} pending in this view</span>}
      >
        <PageToolbar
          left={
            <Dropdown
              options={STATUSES}
              value={status}
              onChange={setStatus}
              searchable={false}
              placeholder="Status"
            />
          }
          right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />}
        />
        {error ? (
          <EmptyState title="Could not load approvals" description={error} />
        ) : (
          <DataTable
            rows={requests || []}
            loading={loading}
            striped
            searchable
            pageSize={15}
            columns={[
              {
                key: "workflow_name",
                header: "Workflow",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{row.workflow_name}</span>
                    <span className="text-muted">{titleCase(row.module)}</span>
                  </div>
                ),
              },
              {
                key: "reference",
                header: "Reference",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{titleCase(row.reference_type)}</span>
                    <span className="text-muted">{row.reference_id}</span>
                  </div>
                ),
              },
              { key: "current_step", header: "Step", align: "right" },
              { key: "requested_at", header: "Requested", body: (row) => formatDate(row.requested_at) },
              { key: "completed_at", header: "Completed", body: (row) => formatDate(row.completed_at) },
              {
                key: "status",
                header: "Status",
                body: (row) => (
                  <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                ),
              },
              {
                key: "actions",
                header: "",
                align: "right",
                body: (row) =>
                  row.status === "pending" && hasPermission("approvals:approve") ? (
                    <Row>
                      <Button label="Action" size="sm" onClick={() => openAction(row)} />
                    </Row>
                  ) : null,
              },
            ]}
            emptyTitle="No approval requests"
            emptyDescription="Requests created through the approval workflow will appear here."
          />
        )}
      </PageCard>

      <Modal
        open={Boolean(action)}
        onClose={() => setAction(null)}
        title="Approval action"
        subtitle={action ? `${action.workflow_name} · step ${action.current_step}` : ""}
        size="sm"
      >
        <form onSubmit={submit}>
          <ModalBody>
            <div className="stack">
              <Dropdown
                label="Decision"
                options={DECISIONS}
                value={decision}
                onChange={setDecision}
                searchable={false}
              />
              <InputTextArea
                label="Remarks"
                rows={3}
                value={remarks}
                onChange={setRemarks}
                hint="Recorded against the approval request and audit trail."
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setAction(null)} />}
            right={<Button type="submit" label="Submit decision" loading={saving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default ApprovalsPage;
