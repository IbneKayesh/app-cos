import Button from "@/components/Button.jsx";
import DataTable from "@/components/DataTable.jsx";
import Dropdown from "@/components/Dropdown.jsx";
import Modal from "@/components/Modal.jsx";
import PageCard, {
  PageCardBody,
  PageCardHeader,
} from "@/components/PageCard.jsx";
import { IconCheck, IconSearch, IconTrash, IconEye } from "@/icons/index.jsx";
import { useApprovals } from "@/hooks/useApprovals.js";
import { formatDate, formatDateTime } from "@/lib/format.js";

const STATUS_OPTIONS = [
  { value: "", label: "All statuses" },
  { value: "Pending", label: "Pending" },
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

const TYPE_OPTIONS = [
  { value: "", label: "All types" },
  { value: "Member", label: "Member" },
  { value: "Employee", label: "Employee" },
  { value: "Savings Account", label: "Savings Account" },
  { value: "DPS Account", label: "DPS Account" },
  { value: "FDR Account", label: "FDR Account" },
  { value: "Loan", label: "Loan" },
];

/** Central approval queue for every module. */
export default function ApprovalPage() {
  const approvals = useApprovals();
  const { pgView, pgName, isBusy, error, listData, formData } = approvals;

  const columns = [
    { key: "request_no", label: "Request No" },
    { key: "entity_type", label: "Type" },
    { key: "action", label: "Action" },
    { key: "title", label: "Request" },
    { key: "requested_by_name", label: "Requested By" },
    { key: "created_at", label: "Requested", type: "datetime" },
    { key: "status", label: "Status", badge: true },
    {
      key: "#",
      label: "Actions",
      className: "actions-col",
      sortable: false,
      body: (row) => (
        <>
          <Button
            variant="link"
            size="sm"
            icon={<IconEye />}
            onClick={() => approvals.setSelected(row)}
          >
            View
          </Button>
          {row.status === "Pending" && (
            <>
              <Button
                variant="link"
                size="sm"
                icon={<IconCheck />}
                onClick={() => approvals.approve(row)}
              >
                Approve
              </Button>
              <Button
                variant="link"
                size="sm"
                className="danger"
                icon={<IconTrash />}
                onClick={() => approvals.reject(row)}
              >
                Reject
              </Button>
            </>
          )}
        </>
      ),
    },
  ];

  return (
    <>
      <PageCard>
        <PageCardHeader
          title={pgName.title}
          subtitle={pgName.subtitle}
          actions={
            <Button
              size="sm"
              icon={<IconSearch />}
              onClick={approvals.getAll}
              disabled={approvals.isBusy}
            >
              Refresh
            </Button>
          }
        />
        {pgView === "form" ? (
          <PageCardBody />
        ) : (
        <PageCardBody>
          <div className="filter-grid">
            <Dropdown
              label="Status"
              options={STATUS_OPTIONS}
              value={approvals.statusFilter}
              onChange={(event) =>
                approvals.setStatusFilter(event.target.value)
              }
            />
            <Dropdown
              label="Type"
              options={TYPE_OPTIONS}
              value={approvals.typeFilter}
              onChange={(event) => approvals.setTypeFilter(event.target.value)}
            />
          </div>
          <DataTable
            columns={columns}
            rows={approvals.listData}
            loading={approvals.isBusy}
            emptyText="No approval requests found"
            searchPlaceholder="Search request number, title or type..."
            exportFileName="approvals"
          />
        </PageCardBody>
        )}
      </PageCard>

      {approvals.selected && (
        <Modal
          title={`Request ${approvals.selected.request_no}`}
          label="Approval request detail"
          onClose={() => approvals.setSelected(null)}
          footer={
            <Button
              variant="secondary"
              onClick={() => approvals.setSelected(null)}
            >
              Close
            </Button>
          }
        >
          <dl className="detail-grid">
            <div>
              <dt>Type / Action</dt>
              <dd>
                {approvals.selected.entity_type} / {approvals.selected.action}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{approvals.selected.status}</dd>
            </div>
            <div>
              <dt>Requested</dt>
              <dd>{formatDateTime(approvals.selected.created_at)}</dd>
            </div>
            <div>
              <dt>Reviewed</dt>
              <dd>
                {approvals.selected.reviewed_at
                  ? `${formatDateTime(approvals.selected.reviewed_at)} · ${approvals.selected.reviewed_by_name || ""}`
                  : "—"}
              </dd>
            </div>
          </dl>
          <p>
            <strong>{approvals.selected.title}</strong>
          </p>
          {approvals.selected.decision_note && (
            <p className="muted">Note: {approvals.selected.decision_note}</p>
          )}
        </Modal>
      )}
    </>
  );
}
