import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import SearchInput from "@/components/SearchInput";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputText from "@/components/InputText";
import InputTextArea from "@/components/InputTextArea";
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import Dropdown from "@/components/Dropdown";
import DescriptionList from "@/components/DescriptionList";
import EmptyState from "@/components/EmptyState";
import TabPage from "@/components/TabPage";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import { apiGet, apiPost, apiRequest } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconEye, IconPlus } from "@/icons";

const GENDER_OPTIONS = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
];

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
  { label: "Deceased", value: "deceased" },
];

const LIFECYCLE_OPTIONS = STATUS_OPTIONS.filter((option) => option.value);

const SHARE_OPTIONS = [
  { label: "Purchase", value: "purchase" },
  { label: "Transfer", value: "transfer" },
  { label: "Refund", value: "refund" },
];

const emptyForm = () => ({
  nameEn: "",
  nameBn: "",
  gender: "male",
  dateOfBirth: "",
  nidNumber: "",
  phone: "",
  email: "",
  occupation: "",
  presentAddress: "",
  permanentAddress: "",
  joiningDate: new Date().toISOString().slice(0, 10),
  shareCount: "0",
});

const emptyNominee = () => ({
  nameEn: "",
  nameBn: "",
  relationship: "",
  nidNumber: "",
  phone: "",
  address: "",
  percentage: "100",
});

const emptyDocument = () => ({
  documentType: "NID",
  documentNumber: "",
  fileName: "",
  filePath: "",
  expiryDate: "",
});

const emptyShare = () => ({
  transactionType: "purchase",
  quantity: "1",
  unitPrice: "100",
  certificateNo: "",
  transactionDate: new Date().toISOString().slice(0, 10),
});

const MembersPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, total: 0 });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  const [statusOpen, setStatusOpen] = useState(false);
  const [statusForm, setStatusForm] = useState({ status: "active", reason: "" });
  const [statusSaving, setStatusSaving] = useState(false);

  const [nomineeOpen, setNomineeOpen] = useState(false);
  const [nominee, setNominee] = useState(emptyNominee);
  const [nomineeSaving, setNomineeSaving] = useState(false);

  const [documentOpen, setDocumentOpen] = useState(false);
  const [memberDocument, setMemberDocument] = useState(emptyDocument);
  const [documentSaving, setDocumentSaving] = useState(false);

  const [shareOpen, setShareOpen] = useState(false);
  const [share, setShare] = useState(emptyShare);
  const [shareSaving, setShareSaving] = useState(false);

  const canUpdate = hasPermission("members:update");

  const load = useCallback(async () => {
    try {
      const query = new URLSearchParams({
        page: String(page),
        pageSize: "20",
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status ? { status } : {}),
      });
      const response = await apiRequest(`members?${query.toString()}`);
      setRows(response?.data || []);
      setMeta(response?.meta || { page, pageSize: 20, total: 0 });
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const loadDetail = async (memberId) => {
    const member = await apiGet(`members/${memberId}`);
    setDetail(member);
    return member;
  };

  const reloadDetail = async () => {
    if (!detail?.id) return;
    try {
      await loadDetail(detail.id);
      await load();
    } catch (err) {
      showToast("Could not refresh member", { detail: err.message, variant: "danger" });
    }
  };

  const handleChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFormError(null);
  };

  const openCreate = () => {
    setForm(emptyForm());
    setFormError(null);
    setCreateOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (!form.nameEn.trim() || !form.nidNumber.trim() || !form.phone.trim() || !form.dateOfBirth) {
      setFormError("Name, date of birth, NID and phone are required.");
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const created = await apiPost("members", {
        ...form,
        shareCount: Number(form.shareCount) || 0,
        email: form.email.trim() || undefined,
      });
      setCreateOpen(false);
      showToast("Member created", {
        detail: `${created.member_no} · ${created.name_en}`,
        variant: "success",
      });
      setPage(1);
      await load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (row) => {
    setDetailOpen(true);
    setDetail(null);
    setActiveTab("profile");
    setDetailLoading(true);
    try {
      await loadDetail(row.id);
    } catch (err) {
      showToast("Could not load member", { detail: err.message, variant: "danger" });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const openStatus = () => {
    setStatusForm({ status: detail?.status || "active", reason: "" });
    setStatusOpen(true);
  };

  const saveStatus = async (event) => {
    event.preventDefault();
    setStatusSaving(true);
    try {
      await apiPost(`members/${detail.id}/status`, {
        status: statusForm.status,
        reason: statusForm.reason.trim() || undefined,
      });
      setStatusOpen(false);
      showToast("Member status updated", { detail: titleCase(statusForm.status), variant: "success" });
      await reloadDetail();
    } catch (err) {
      showToast("Could not change status", { detail: err.message, variant: "danger" });
    } finally {
      setStatusSaving(false);
    }
  };

  const saveNominee = async (event) => {
    event.preventDefault();
    setNomineeSaving(true);
    try {
      await apiPost(`members/${detail.id}/nominees`, {
        ...nominee,
        percentage: Number(nominee.percentage),
        nameBn: nominee.nameBn.trim() || undefined,
      });
      setNomineeOpen(false);
      setNominee(emptyNominee());
      showToast("Nominee added", { variant: "success" });
      await reloadDetail();
    } catch (err) {
      showToast("Could not add nominee", { detail: err.message, variant: "danger" });
    } finally {
      setNomineeSaving(false);
    }
  };

  const saveDocument = async (event) => {
    event.preventDefault();
    setDocumentSaving(true);
    try {
      await apiPost(`members/${detail.id}/documents`, {
        documentType: memberDocument.documentType.trim(),
        documentNumber: memberDocument.documentNumber.trim() || undefined,
        fileName: memberDocument.fileName.trim(),
        filePath: memberDocument.filePath.trim(),
        expiryDate: memberDocument.expiryDate || undefined,
      });
      setDocumentOpen(false);
      setMemberDocument(emptyDocument());
      showToast("KYC document recorded", { variant: "success" });
      await reloadDetail();
    } catch (err) {
      showToast("Could not record document", { detail: err.message, variant: "danger" });
    } finally {
      setDocumentSaving(false);
    }
  };

  const saveShare = async (event) => {
    event.preventDefault();
    setShareSaving(true);
    try {
      await apiPost(`members/${detail.id}/shares`, {
        transactionType: share.transactionType,
        quantity: Number(share.quantity),
        unitPrice: Number(share.unitPrice),
        certificateNo: share.certificateNo.trim(),
        transactionDate: share.transactionDate || undefined,
      });
      setShareOpen(false);
      setShare(emptyShare());
      showToast("Share transaction posted", { variant: "success" });
      await reloadDetail();
    } catch (err) {
      showToast("Could not post share transaction", { detail: err.message, variant: "danger" });
    } finally {
      setShareSaving(false);
    }
  };

  const columns = [
    {
      key: "member_no",
      header: "Member",
      sortable: true,
      body: (row) => (
        <div className="stack stack-sm">
          <span style={{ fontWeight: "bold" }}>{row.member_no}</span>
          <span>{row.name_en}</span>
          {row.name_bn && <span className="text-muted">{row.name_bn}</span>}
        </div>
      ),
    },
    {
      key: "phone",
      header: "Contact",
      body: (row) => (
        <div className="stack stack-sm">
          <span>{row.phone}</span>
          {row.nid_number && <span className="text-muted">NID {row.nid_number}</span>}
        </div>
      ),
    },
    {
      key: "branch_name",
      header: "Branch",
      body: (row) => (
        <div className="stack stack-sm">
          <span>{row.branch_name || "—"}</span>
          {row.branch_code && <span className="text-muted">{row.branch_code}</span>}
        </div>
      ),
    },
    {
      key: "share_count",
      header: "Shares",
      align: "right",
      sortable: true,
    },
    {
      key: "joining_date",
      header: "Joined",
      body: (row) => formatDate(row.joining_date),
    },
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
      body: (row) => (
        <Row>
          <Button
            icon={<IconEye size={14} />}
            size="sm"
            variant="neutral"
            outlined
            aria-label={`View ${row.member_no}`}
            onClick={() => openDetail(row)}
          />
        </Row>
      ),
    },
  ];

  const detailTabs = detail
    ? [
        {
          id: "profile",
          label: "Profile",
          content: (
            <div className="stack">
              <div className="row" style={{ justifyContent: "flex-end" }}>
                {canUpdate && <Button label="Change status" size="sm" outlined onClick={openStatus} />}
              </div>
              <DescriptionList
                columns={2}
                items={[
                  { label: "Bangla name", value: detail.name_bn },
                  { label: "Status", value: titleCase(detail.status) },
                  { label: "Phone", value: detail.phone },
                  { label: "Email", value: detail.email },
                  { label: "NID", value: detail.nid_number },
                  { label: "Birth certificate", value: detail.birth_certificate_no },
                  { label: "Gender", value: titleCase(detail.gender) },
                  { label: "Date of birth", value: formatDate(detail.date_of_birth) },
                  { label: "Joining date", value: formatDate(detail.joining_date) },
                  { label: "Shares", value: detail.share_count },
                  { label: "Occupation", value: detail.occupation },
                  { label: "Present address", value: detail.present_address },
                  { label: "Permanent address", value: detail.permanent_address },
                  { label: "Father", value: detail.father_name },
                  { label: "Mother", value: detail.mother_name },
                  { label: "Spouse", value: detail.spouse_name },
                ]}
              />
            </div>
          ),
        },
        {
          id: "accounts",
          label: "Accounts",
          badge: detail.accounts?.length || 0,
          content: (
            <DataTable
              rows={detail.accounts || []}
              dense
              pagination={false}
              columns={[
                { key: "account_no", header: "Account" },
                { key: "product_name", header: "Product" },
                {
                  key: "balance",
                  header: "Balance",
                  align: "right",
                  body: (row) => formatMoney(row.balance),
                },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No accounts yet"
              emptyDescription="Open a savings account for this member."
            />
          ),
        },
        {
          id: "nominees",
          label: "Nominees",
          badge: detail.nominees?.length || 0,
          content: (
            <div className="stack">
              <div className="row" style={{ justifyContent: "flex-end" }}>
                {canUpdate && (
                  <Button
                    label="Add nominee"
                    icon={<IconPlus size={14} />}
                    size="sm"
                    onClick={() => {
                      setNominee(emptyNominee());
                      setNomineeOpen(true);
                    }}
                  />
                )}
              </div>
              <DataTable
                rows={detail.nominees || []}
                dense
                pagination={false}
                columns={[
                  { key: "name_en", header: "Name" },
                  { key: "relationship", header: "Relationship" },
                  { key: "phone", header: "Phone" },
                  {
                    key: "percentage",
                    header: "Share",
                    align: "right",
                    body: (row) => `${Number(row.percentage)}%`,
                  },
                  { key: "nid_number", header: "NID" },
                ]}
                emptyTitle="No nominees"
                emptyDescription="Add at least one nominee for this member."
              />
            </div>
          ),
        },
        {
          id: "documents",
          label: "KYC",
          badge: detail.documents?.length || 0,
          content: (
            <div className="stack">
              <div className="row" style={{ justifyContent: "flex-end" }}>
                {canUpdate && (
                  <Button
                    label="Add document"
                    icon={<IconPlus size={14} />}
                    size="sm"
                    onClick={() => {
                      setMemberDocument(emptyDocument());
                      setDocumentOpen(true);
                    }}
                  />
                )}
              </div>
              <DataTable
                rows={detail.documents || []}
                dense
                pagination={false}
                columns={[
                  { key: "document_type", header: "Type" },
                  { key: "document_number", header: "Number" },
                  { key: "file_name", header: "File" },
                  {
                    key: "expiry_date",
                    header: "Expires",
                    body: (row) => formatDate(row.expiry_date),
                  },
                  {
                    key: "uploaded_at",
                    header: "Uploaded",
                    body: (row) => formatDate(row.uploaded_at),
                  },
                ]}
                emptyTitle="No KYC documents"
              />
            </div>
          ),
        },
        {
          id: "shares",
          label: "Shares",
          badge: detail.shares?.length || 0,
          content: (
            <div className="stack">
              <div className="row" style={{ justifyContent: "flex-end" }}>
                {canUpdate && (
                  <Button
                    label="Record share"
                    icon={<IconPlus size={14} />}
                    size="sm"
                    onClick={() => {
                      setShare(emptyShare());
                      setShareOpen(true);
                    }}
                  />
                )}
              </div>
              <DataTable
                rows={detail.shares || []}
                dense
                pagination={false}
                columns={[
                  { key: "share_certificate_no", header: "Certificate" },
                  {
                    key: "transaction_type",
                    header: "Type",
                    body: (row) => titleCase(row.transaction_type),
                  },
                  {
                    key: "quantity",
                    header: "Quantity",
                    align: "right",
                  },
                  {
                    key: "unit_price",
                    header: "Unit price",
                    align: "right",
                    body: (row) => formatMoney(row.unit_price),
                  },
                  {
                    key: "total_amount",
                    header: "Total",
                    align: "right",
                    body: (row) => formatMoney(row.total_amount),
                  },
                  {
                    key: "transaction_date",
                    header: "Date",
                    body: (row) => formatDate(row.transaction_date),
                  },
                ]}
                emptyTitle="No share transactions"
              />
            </div>
          ),
        },
        {
          id: "history",
          label: "Status history",
          badge: detail.statusHistory?.length || 0,
          content: (
            <DataTable
              rows={detail.statusHistory || []}
              dense
              pagination={false}
              columns={[
                {
                  key: "old_status",
                  header: "From",
                  body: (row) => titleCase(row.old_status),
                },
                {
                  key: "new_status",
                  header: "To",
                  body: (row) => (
                    <Badge
                      value={titleCase(row.new_status)}
                      variant={statusVariant(row.new_status)}
                      size="sm"
                    />
                  ),
                },
                { key: "reason", header: "Reason" },
                {
                  key: "changed_at",
                  header: "Changed",
                  body: (row) => formatDate(row.changed_at),
                },
              ]}
              emptyTitle="No status changes"
            />
          ),
        },
      ]
    : [];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Members" }]} />

      <PageCard
        title="Member register"
        subtitle="Every member of the society, across branches"
        actions={
          hasPermission("members:create") && (
            <Button label="New member" icon={<IconPlus size={14} />} onClick={openCreate} />
          )
        }
      >
        <PageToolbar
          left={
            <div className="row">
              <SearchInput
                value={search}
                onChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                placeholder="Search member no, name, phone or NID"
              />
              <Dropdown
                options={STATUS_OPTIONS}
                value={status}
                onChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
                searchable={false}
                placeholder="Status"
              />
            </div>
          }
          right={<span className="text-muted">{meta.total} members</span>}
        />

        {error ? (
          <EmptyState
            title="Could not load members"
            description={error}
            action={
              <Button
                label="Retry"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  load();
                }}
              />
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={rows}
            loading={loading}
            striped
            page={meta.page}
            pageSize={meta.pageSize}
            total={meta.total}
            onPageChange={setPage}
            emptyTitle="No members found"
            emptyDescription="Create the first member to open accounts and collect deposits."
          />
        )}
      </PageCard>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New member"
        subtitle="Register a member in the current branch"
        size="lg"
      >
        <form onSubmit={save}>
          <ModalBody>
            {formError && (
              <div className="login-alert login-alert-danger" role="alert">
                {formError}
              </div>
            )}
            <div className="grid">
              <div className="col-span-6">
                <InputText
                  label="Full name (English)"
                  required
                  value={form.nameEn}
                  onChange={(value) => handleChange("nameEn", value)}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Full name (Bangla)"
                  value={form.nameBn}
                  onChange={(value) => handleChange("nameBn", value)}
                />
              </div>
              <div className="col-span-4">
                <Dropdown
                  label="Gender"
                  options={GENDER_OPTIONS}
                  value={form.gender}
                  onChange={(value) => handleChange("gender", value)}
                  searchable={false}
                />
              </div>
              <div className="col-span-4">
                <InputCalendar
                  label="Date of birth"
                  required
                  value={form.dateOfBirth}
                  onChange={(value) => handleChange("dateOfBirth", value)}
                  max={new Date().toISOString().slice(0, 10)}
                />
              </div>
              <div className="col-span-4">
                <InputCalendar
                  label="Joining date"
                  value={form.joiningDate}
                  onChange={(value) => handleChange("joiningDate", value)}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="NID number"
                  required
                  value={form.nidNumber}
                  onChange={(value) => handleChange("nidNumber", value)}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Phone"
                  required
                  value={form.phone}
                  onChange={(value) => handleChange("phone", value)}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(value) => handleChange("email", value)}
                />
              </div>
              <div className="col-span-3">
                <InputText
                  label="Occupation"
                  value={form.occupation}
                  onChange={(value) => handleChange("occupation", value)}
                />
              </div>
              <div className="col-span-3">
                <InputText
                  label="Shares"
                  type="number"
                  min="0"
                  value={form.shareCount}
                  onChange={(value) => handleChange("shareCount", value)}
                />
              </div>
              <div className="col-span-6">
                <InputTextArea
                  label="Present address"
                  rows={2}
                  value={form.presentAddress}
                  onChange={(value) => handleChange("presentAddress", value)}
                />
              </div>
              <div className="col-span-6">
                <InputTextArea
                  label="Permanent address"
                  rows={2}
                  value={form.permanentAddress}
                  onChange={(value) => handleChange("permanentAddress", value)}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setCreateOpen(false)}
              />
            }
            right={
              <Button
                type="submit"
                label={saving ? "Saving..." : "Create member"}
                loading={saving}
                variant="primary"
              />
            }
          />
        </form>
      </Modal>

      <Modal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detail ? `${detail.member_no} · ${detail.name_en}` : "Member"}
        subtitle={detail?.branch_name || "Member profile"}
        size="xl"
      >
        <ModalBody>
          {detailLoading ? (
            <p className="text-muted">Loading member…</p>
          ) : detail ? (
            <TabPage tabs={detailTabs} activeId={activeTab} onChange={setActiveTab} />
          ) : null}
        </ModalBody>
        <ModalFooter
          right={<Button label="Close" variant="neutral" outlined onClick={() => setDetailOpen(false)} />}
        />
      </Modal>

      <Modal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Change member status"
        subtitle={detail ? `${detail.member_no} · ${detail.name_en}` : ""}
        size="sm"
      >
        <form onSubmit={saveStatus}>
          <ModalBody>
            <div className="stack">
              <Dropdown
                label="New status"
                options={LIFECYCLE_OPTIONS}
                value={statusForm.status}
                onChange={(value) => setStatusForm({ ...statusForm, status: value })}
                searchable={false}
                required
              />
              <InputTextArea
                label="Reason"
                rows={3}
                value={statusForm.reason}
                onChange={(value) => setStatusForm({ ...statusForm, reason: value })}
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setStatusOpen(false)}
              />
            }
            right={<Button type="submit" label="Update status" loading={statusSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={nomineeOpen}
        onClose={() => setNomineeOpen(false)}
        title="Add nominee"
        subtitle="Nominee percentages may total up to 100%"
        size="lg"
      >
        <form onSubmit={saveNominee}>
          <ModalBody>
            <div className="grid">
              <div className="col-span-6">
                <InputText
                  label="Name (English)"
                  required
                  value={nominee.nameEn}
                  onChange={(value) => setNominee({ ...nominee, nameEn: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Name (Bangla)"
                  value={nominee.nameBn}
                  onChange={(value) => setNominee({ ...nominee, nameBn: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Relationship"
                  required
                  value={nominee.relationship}
                  onChange={(value) => setNominee({ ...nominee, relationship: value })}
                />
              </div>
              <div className="col-span-6">
                <InputNumber
                  label="Percentage"
                  min={0.01}
                  max={100}
                  step={0.01}
                  required
                  value={nominee.percentage}
                  onChange={(value) => setNominee({ ...nominee, percentage: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="NID"
                  value={nominee.nidNumber}
                  onChange={(value) => setNominee({ ...nominee, nidNumber: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Phone"
                  value={nominee.phone}
                  onChange={(value) => setNominee({ ...nominee, phone: value })}
                />
              </div>
              <div className="col-span-12">
                <InputTextArea
                  label="Address"
                  rows={2}
                  value={nominee.address}
                  onChange={(value) => setNominee({ ...nominee, address: value })}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setNomineeOpen(false)}
              />
            }
            right={<Button type="submit" label="Add nominee" loading={nomineeSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={documentOpen}
        onClose={() => setDocumentOpen(false)}
        title="Add KYC document"
        subtitle="Record the document metadata against this member"
        size="lg"
      >
        <form onSubmit={saveDocument}>
          <ModalBody>
            <div className="grid">
              <div className="col-span-6">
                <InputText
                  label="Document type"
                  required
                  value={memberDocument.documentType}
                  onChange={(value) => setMemberDocument({ ...memberDocument, documentType: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Document number"
                  value={memberDocument.documentNumber}
                  onChange={(value) =>
                    setMemberDocument({ ...memberDocument, documentNumber: value })
                  }
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="File name"
                  required
                  value={memberDocument.fileName}
                  onChange={(value) => setMemberDocument({ ...memberDocument, fileName: value })}
                />
              </div>
              <div className="col-span-6">
                <InputCalendar
                  label="Expiry date"
                  value={memberDocument.expiryDate}
                  onChange={(value) => setMemberDocument({ ...memberDocument, expiryDate: value })}
                />
              </div>
              <div className="col-span-12">
                <InputText
                  label="File path"
                  required
                  value={memberDocument.filePath}
                  onChange={(value) => setMemberDocument({ ...memberDocument, filePath: value })}
                  hint="Path or URL of the stored file."
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setDocumentOpen(false)}
              />
            }
            right={<Button type="submit" label="Save document" loading={documentSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title="Record share transaction"
        subtitle={detail ? `${detail.member_no} · ${detail.name_en}` : ""}
        size="sm"
      >
        <form onSubmit={saveShare}>
          <ModalBody>
            <div className="stack">
              <Dropdown
                label="Transaction type"
                options={SHARE_OPTIONS}
                value={share.transactionType}
                onChange={(value) => setShare({ ...share, transactionType: value })}
                searchable={false}
                required
              />
              <InputNumber
                label="Quantity"
                min={1}
                step={1}
                required
                value={share.quantity}
                onChange={(value) => setShare({ ...share, quantity: value })}
              />
              <InputNumber
                label="Unit price"
                min={0}
                step={0.01}
                required
                value={share.unitPrice}
                onChange={(value) => setShare({ ...share, unitPrice: value })}
              />
              <InputText
                label="Certificate number"
                required
                value={share.certificateNo}
                onChange={(value) => setShare({ ...share, certificateNo: value })}
              />
              <InputCalendar
                label="Transaction date"
                value={share.transactionDate}
                onChange={(value) => setShare({ ...share, transactionDate: value })}
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setShareOpen(false)}
              />
            }
            right={<Button type="submit" label="Post share" loading={shareSaving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default MembersPage;
