import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import DataTable, { Row } from "@/components/DataTable";
import TabPage from "@/components/TabPage";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import DescriptionList from "@/components/DescriptionList";
import EmptyState from "@/components/EmptyState";
import Dropdown from "@/components/Dropdown";
import InputNumber from "@/components/InputNumber";
import InputText from "@/components/InputText";
import InputTextArea from "@/components/InputTextArea";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import { apiGet, apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconEye, IconPlus } from "@/icons";

const PAYMENT_METHODS = [
  { label: "Cash", value: "cash" },
  { label: "Bank", value: "bank" },
  { label: "Mobile banking", value: "mobile" },
];

const DECISION_OPTIONS = [
  { label: "Approve", value: "approved" },
  { label: "Reject", value: "rejected" },
];

const emptyApplication = () => ({
  memberId: "",
  productTypeId: "",
  requestedAmount: "",
  requestedDuration: "12",
  purpose: "",
  proposedRate: "12",
});

const LoanPortfolioPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const [rows, setRows] = useState([]);
  const [applications, setApplications] = useState([]);
  const [members, setMembers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("schedule");

  const [applyOpen, setApplyOpen] = useState(false);
  const [application, setApplication] = useState(emptyApplication);
  const [applySaving, setApplySaving] = useState(false);
  const [applyError, setApplyError] = useState(null);

  const [decision, setDecision] = useState(null);
  const [decisionSaving, setDecisionSaving] = useState(false);

  const [disburseOpen, setDisburseOpen] = useState(false);
  const [disbursement, setDisbursement] = useState({ deductions: "0", paymentMethod: "cash" });
  const [disburseSaving, setDisburseSaving] = useState(false);

  const [repayOpen, setRepayOpen] = useState(false);
  const [repayment, setRepayment] = useState({ amount: "" });
  const [repaySaving, setRepaySaving] = useState(false);

  const canApprove = hasPermission("loans:approve");
  const canCreate = hasPermission("loans:create");
  const loanProducts = (products || []).filter(
    (product) => product.product_category === "LOAN" && product.is_active,
  );

  const load = useCallback(async () => {
    try {
      const [loans, apps, memberRows, productRows] = await Promise.all([
        apiGet("loans"),
        apiGet("loans/applications"),
        apiGet("members?pageSize=100").catch(() => []),
        apiGet("products").catch(() => []),
      ]);
      setRows(loans || []);
      setApplications(apps || []);
      setMembers(memberRows || []);
      setProducts(productRows || []);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const openDetail = async (row) => {
    setDetailOpen(true);
    setDetail(null);
    setActiveTab("schedule");
    setDetailLoading(true);
    try {
      setDetail(await apiGet(`loans/${row.id}`));
    } catch (err) {
      showToast("Could not load loan", { detail: err.message, variant: "danger" });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const reloadDetail = async () => {
    if (!detail?.id) return;
    try {
      setDetail(await apiGet(`loans/${detail.id}`));
      await load();
    } catch (err) {
      showToast("Could not refresh loan", { detail: err.message, variant: "danger" });
    }
  };

  const openApply = () => {
    setApplication({
      ...emptyApplication(),
      memberId: members[0]?.id || "",
      productTypeId: loanProducts[0]?.id || "",
    });
    setApplyError(null);
    setApplyOpen(true);
  };

  const saveApplication = async (event) => {
    event.preventDefault();
    if (!application.memberId || !application.productTypeId) {
      setApplyError("Choose a member and a loan product.");
      return;
    }
    setApplySaving(true);
    setApplyError(null);
    try {
      const created = await apiPost("loans/applications", {
        memberId: application.memberId,
        productTypeId: application.productTypeId,
        requestedAmount: Number(application.requestedAmount),
        requestedDuration: Number(application.requestedDuration),
        purpose: application.purpose.trim() || undefined,
        proposedInterestRate: Number(application.proposedRate) / 100,
      });
      setApplyOpen(false);
      showToast("Loan application created", {
        detail: created.application_no,
        variant: "success",
      });
      await load();
    } catch (err) {
      setApplyError(err.message);
    } finally {
      setApplySaving(false);
    }
  };

  const openDecision = (row) => {
    setDecision({
      application: row,
      choice: "approved",
      approvedAmount: String(row.requested_amount),
      approvedRate: String(Number(row.proposed_interest_rate || 0) * 100),
      remarks: "",
    });
  };

  const saveDecision = async (event) => {
    event.preventDefault();
    setDecisionSaving(true);
    try {
      await apiPost(`loans/applications/${decision.application.id}/decide`, {
        decision: decision.choice,
        ...(decision.choice === "approved"
          ? {
              approvedAmount: Number(decision.approvedAmount),
              approvedRate: Number(decision.approvedRate) / 100,
            }
          : {}),
        remarks: decision.remarks.trim() || undefined,
      });
      setDecision(null);
      showToast(
        decision.choice === "approved" ? "Loan approved" : "Loan rejected",
        { variant: "success" },
      );
      await load();
    } catch (err) {
      showToast("Could not save decision", { detail: err.message, variant: "danger" });
    } finally {
      setDecisionSaving(false);
    }
  };

  const openDisburse = () => {
    setDisbursement({ deductions: "0", paymentMethod: "cash" });
    setDisburseOpen(true);
  };

  const saveDisbursement = async (event) => {
    event.preventDefault();
    setDisburseSaving(true);
    try {
      await apiPost(`loans/${detail.id}/disburse`, {
        deductions: Number(disbursement.deductions) || 0,
        paymentMethod: disbursement.paymentMethod,
      });
      setDisburseOpen(false);
      showToast("Loan disbursed", { variant: "success" });
      await reloadDetail();
    } catch (err) {
      showToast("Could not disburse loan", { detail: err.message, variant: "danger" });
    } finally {
      setDisburseSaving(false);
    }
  };

  const openRepay = () => {
    setRepayment({
      amount: String(
        Number(detail?.outstanding_principal || 0) + Number(detail?.outstanding_interest || 0),
      ),
    });
    setRepayOpen(true);
  };

  const saveRepayment = async (event) => {
    event.preventDefault();
    setRepaySaving(true);
    try {
      await apiPost(`loans/${detail.id}/repay`, { amount: Number(repayment.amount) });
      setRepayOpen(false);
      showToast("Loan repayment posted", { detail: formatMoney(repayment.amount), variant: "success" });
      await reloadDetail();
    } catch (err) {
      showToast("Could not post repayment", { detail: err.message, variant: "danger" });
    } finally {
      setRepaySaving(false);
    }
  };

  const columns = [
    {
      key: "account_no",
      header: "Loan account",
      sortable: true,
      body: (row) => (
        <div className="stack stack-sm">
          <span style={{ fontWeight: "bold" }}>{row.account_no}</span>
          <span className="text-muted">{row.member_name}</span>
        </div>
      ),
    },
    {
      key: "loan_amount",
      header: "Sanctioned",
      align: "right",
      body: (row) => formatMoney(row.loan_amount),
    },
    {
      key: "outstanding_principal",
      header: "Outstanding principal",
      align: "right",
      body: (row) => formatMoney(row.outstanding_principal),
    },
    {
      key: "outstanding_interest",
      header: "Outstanding interest",
      align: "right",
      body: (row) => formatMoney(row.outstanding_interest),
    },
    {
      key: "interest_rate",
      header: "Rate",
      align: "right",
      body: (row) => `${(Number(row.interest_rate || 0) * 100).toFixed(2)}%`,
    },
    {
      key: "next_due_date",
      header: "Next due",
      body: (row) => formatDate(row.next_due_date),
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
            aria-label={`View ${row.account_no}`}
            onClick={() => openDetail(row)}
          />
        </Row>
      ),
    },
  ];

  const detailTabs = detail
    ? [
        {
          id: "schedule",
          label: "Schedule",
          badge: detail.schedules?.length || 0,
          content: (
            <DataTable
              rows={detail.schedules || []}
              dense
              pagination={false}
              columns={[
                { key: "installment_no", header: "#", align: "right" },
                { key: "due_date", header: "Due date", body: (row) => formatDate(row.due_date) },
                {
                  key: "principal_due",
                  header: "Principal",
                  align: "right",
                  body: (row) => formatMoney(row.principal_due),
                },
                {
                  key: "interest_due",
                  header: "Interest",
                  align: "right",
                  body: (row) => formatMoney(row.interest_due),
                },
                {
                  key: "total_due",
                  header: "Total",
                  align: "right",
                  body: (row) => formatMoney(row.total_due),
                },
                {
                  key: "paid_amount",
                  header: "Paid",
                  align: "right",
                  body: (row) => formatMoney(row.paid_amount),
                },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No schedule"
            />
          ),
        },
        {
          id: "payments",
          label: "Payments",
          badge: detail.payments?.length || 0,
          content: (
            <DataTable
              rows={detail.payments || []}
              dense
              pagination={false}
              columns={[
                {
                  key: "payment_date",
                  header: "Date",
                  body: (row) => formatDate(row.payment_date),
                },
                {
                  key: "total_amount",
                  header: "Total",
                  align: "right",
                  body: (row) => formatMoney(row.total_amount),
                },
                {
                  key: "principal_amount",
                  header: "Principal",
                  align: "right",
                  body: (row) => formatMoney(row.principal_amount),
                },
                {
                  key: "interest_amount",
                  header: "Interest",
                  align: "right",
                  body: (row) => formatMoney(row.interest_amount),
                },
                {
                  key: "advance_amount",
                  header: "Advance",
                  align: "right",
                  body: (row) => formatMoney(row.advance_amount),
                },
                { key: "receipt_no", header: "Receipt" },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No repayments yet"
            />
          ),
        },
        {
          id: "disbursements",
          label: "Disbursements",
          badge: detail.disbursements?.length || 0,
          content: (
            <DataTable
              rows={detail.disbursements || []}
              dense
              pagination={false}
              columns={[
                { key: "disbursement_no", header: "Number" },
                {
                  key: "disbursement_date",
                  header: "Date",
                  body: (row) => formatDate(row.disbursement_date),
                },
                {
                  key: "gross_amount",
                  header: "Gross",
                  align: "right",
                  body: (row) => formatMoney(row.gross_amount),
                },
                {
                  key: "deductions",
                  header: "Deductions",
                  align: "right",
                  body: (row) => formatMoney(row.deductions),
                },
                {
                  key: "net_amount",
                  header: "Net paid",
                  align: "right",
                  body: (row) => formatMoney(row.net_amount),
                },
                { key: "payment_method", header: "Method", body: (row) => titleCase(row.payment_method) },
              ]}
              emptyTitle="Not disbursed"
            />
          ),
        },
        {
          id: "approvals",
          label: "Approvals",
          badge: detail.approvals?.length || 0,
          content: (
            <DataTable
              rows={detail.approvals || []}
              dense
              pagination={false}
              columns={[
                { key: "approval_level", header: "Level", align: "right" },
                { key: "approver_name", header: "Approver" },
                {
                  key: "approved_amount",
                  header: "Amount",
                  align: "right",
                  body: (row) => formatMoney(row.approved_amount),
                },
                {
                  key: "approved_rate",
                  header: "Rate",
                  align: "right",
                  body: (row) => `${(Number(row.approved_rate || 0) * 100).toFixed(2)}%`,
                },
                {
                  key: "decision",
                  header: "Decision",
                  body: (row) => (
                    <Badge value={titleCase(row.decision)} variant={statusVariant(row.decision)} size="sm" />
                  ),
                },
                { key: "remarks", header: "Remarks" },
                {
                  key: "decision_at",
                  header: "Decided",
                  body: (row) => formatDate(row.decision_at),
                },
              ]}
              emptyTitle="No decisions"
            />
          ),
        },
      ]
    : [];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Loans" }]} />

      <PageCard
        title="Loan portfolio"
        subtitle={`${rows.length} accounts · ${applications.length} applications`}
        actions={
          hasPermission("loans:create") && (
            <Button label="New application" icon={<IconPlus size={14} />} onClick={openApply} />
          )
        }
      >
        {error ? (
          <EmptyState
            title="Could not load loans"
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
            pageSize={15}
            emptyTitle="No loans yet"
            emptyDescription="Approved loan applications will appear here with their schedule."
          />
        )}
      </PageCard>

      <PageCard title="Applications" subtitle="Loan requests awaiting a decision">
        <DataTable
          rows={applications}
          loading={loading}
          dense
          striped
          pageSize={10}
          columns={[
            { key: "application_no", header: "Application" },
            {
              key: "member_name",
              header: "Member",
              body: (row) => (
                <div className="stack stack-sm">
                  <span>{row.member_name}</span>
                  <span className="text-muted">{row.member_no}</span>
                </div>
              ),
            },
            {
              key: "requested_amount",
              header: "Requested",
              align: "right",
              body: (row) => formatMoney(row.requested_amount),
            },
            {
              key: "requested_duration",
              header: "Duration",
              align: "right",
              body: (row) => `${row.requested_duration} months`,
            },
            {
              key: "application_date",
              header: "Date",
              body: (row) => formatDate(row.application_date),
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
              body: (row) =>
                row.status === "pending" && canApprove ? (
                  <Button label="Decide" size="sm" onClick={() => openDecision(row)} />
                ) : null,
            },
          ]}
          emptyTitle="No applications"
          emptyDescription="New loan requests will show up here."
        />
      </PageCard>

      <Modal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detail?.account_no || "Loan account"}
        subtitle={detail?.member_name || "Loan detail"}
        size="xl"
      >
        <ModalBody>
          {detailLoading ? (
            <p className="text-muted">Loading loan…</p>
          ) : detail ? (
            <div className="stack">
              <DescriptionList
                columns={3}
                items={[
                  { label: "Member", value: detail.member_name },
                  { label: "Member no", value: detail.member_no },
                  { label: "Product", value: detail.product_name },
                  { label: "Status", value: titleCase(detail.status) },
                  { label: "Sanctioned", value: formatMoney(detail.loan_amount) },
                  { label: "Disbursed", value: formatMoney(detail.disbursed_amount) },
                  {
                    label: "Outstanding principal",
                    value: formatMoney(detail.outstanding_principal),
                  },
                  {
                    label: "Outstanding interest",
                    value: formatMoney(detail.outstanding_interest),
                  },
                  {
                    label: "Rate",
                    value: `${(Number(detail.interest_rate || 0) * 100).toFixed(2)}%`,
                  },
                  { label: "Installments", value: detail.installment_count },
                  { label: "First due", value: formatDate(detail.first_due_date) },
                  { label: "Maturity", value: formatDate(detail.maturity_date) },
                ]}
              />
              <TabPage tabs={detailTabs} activeId={activeTab} onChange={setActiveTab} />
            </div>
          ) : null}
        </ModalBody>
        <ModalFooter
          left={
            detail ? (
              <Row>
                {detail.status === "pending" && canApprove && (
                  <Button label="Disburse" variant="primary" onClick={openDisburse} />
                )}
                {detail.status === "active" && canCreate && (
                  <Button label="Post repayment" variant="primary" onClick={openRepay} />
                )}
              </Row>
            ) : null
          }
          right={<Button label="Close" variant="neutral" outlined onClick={() => setDetailOpen(false)} />}
        />
      </Modal>

      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="New loan application"
        subtitle="The request goes to the approvals desk before an account is opened"
        size="lg"
      >
        <form onSubmit={saveApplication}>
          <ModalBody>
            {applyError && (
              <div className="login-alert login-alert-danger" role="alert">
                {applyError}
              </div>
            )}
            <div className="grid">
              <div className="col-span-6">
                <Dropdown
                  label="Member"
                  options={members.map((member) => ({
                    label: `${member.member_no} · ${member.name_en}`,
                    value: member.id,
                  }))}
                  value={application.memberId}
                  onChange={(value) => setApplication({ ...application, memberId: value })}
                  placeholder="Search member"
                  required
                />
              </div>
              <div className="col-span-6">
                <Dropdown
                  label="Loan product"
                  options={loanProducts.map((product) => ({
                    label: `${product.code} · ${product.name_en}`,
                    value: product.id,
                  }))}
                  value={application.productTypeId}
                  onChange={(value) => setApplication({ ...application, productTypeId: value })}
                  placeholder="Choose product"
                  required
                />
              </div>
              <div className="col-span-6">
                <InputNumber
                  label="Requested amount"
                  min={0}
                  step={0.01}
                  required
                  value={application.requestedAmount}
                  onChange={(value) => setApplication({ ...application, requestedAmount: value })}
                />
              </div>
              <div className="col-span-6">
                <InputNumber
                  label="Duration (months)"
                  min={1}
                  step={1}
                  required
                  value={application.requestedDuration}
                  onChange={(value) => setApplication({ ...application, requestedDuration: value })}
                />
              </div>
              <div className="col-span-6">
                <InputNumber
                  label="Proposed interest rate (%)"
                  min={0}
                  max={100}
                  step={0.01}
                  value={application.proposedRate}
                  onChange={(value) => setApplication({ ...application, proposedRate: value })}
                />
              </div>
              <div className="col-span-6">
                <InputTextArea
                  label="Purpose"
                  rows={2}
                  value={application.purpose}
                  onChange={(value) => setApplication({ ...application, purpose: value })}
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
                onClick={() => setApplyOpen(false)}
              />
            }
            right={<Button type="submit" label="Submit application" loading={applySaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title="Loan decision"
        subtitle={
          decision
            ? `${decision.application.application_no} · ${formatMoney(decision.application.requested_amount)}`
            : ""
        }
        size="sm"
      >
        <form onSubmit={saveDecision}>
          <ModalBody>
            <div className="stack">
              <Dropdown
                label="Decision"
                options={DECISION_OPTIONS}
                value={decision?.choice || "approved"}
                onChange={(value) => setDecision({ ...decision, choice: value })}
                searchable={false}
                required
              />
              {decision?.choice === "approved" && (
                <>
                  <InputNumber
                    label="Approved amount"
                    min={0}
                    step={0.01}
                    required
                    value={decision.approvedAmount}
                    onChange={(value) => setDecision({ ...decision, approvedAmount: value })}
                  />
                  <InputNumber
                    label="Approved rate (%)"
                    min={0}
                    max={100}
                    step={0.01}
                    required
                    value={decision.approvedRate}
                    onChange={(value) => setDecision({ ...decision, approvedRate: value })}
                  />
                </>
              )}
              <InputTextArea
                label="Remarks"
                rows={2}
                value={decision?.remarks || ""}
                onChange={(value) => setDecision({ ...decision, remarks: value })}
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
                onClick={() => setDecision(null)}
              />
            }
            right={<Button type="submit" label="Save decision" loading={decisionSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={disburseOpen}
        onClose={() => setDisburseOpen(false)}
        title="Disburse loan"
        subtitle={detail ? `${detail.account_no} · sanctioned ${formatMoney(detail.loan_amount)}` : ""}
        size="sm"
      >
        <form onSubmit={saveDisbursement}>
          <ModalBody>
            <div className="stack">
              <InputNumber
                label="Deductions"
                min={0}
                step={0.01}
                value={disbursement.deductions}
                onChange={(value) => setDisbursement({ ...disbursement, deductions: value })}
                hint="Processing fees and other deductions are credited to income."
              />
              <Dropdown
                label="Payment method"
                options={PAYMENT_METHODS}
                value={disbursement.paymentMethod}
                onChange={(value) => setDisbursement({ ...disbursement, paymentMethod: value })}
                searchable={false}
              />
              <InputText
                label="Net payable"
                value={formatMoney(
                  Number(detail?.loan_amount || 0) - Number(disbursement.deductions || 0),
                )}
                readOnly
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
                onClick={() => setDisburseOpen(false)}
              />
            }
            right={<Button type="submit" label="Disburse" loading={disburseSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={repayOpen}
        onClose={() => setRepayOpen(false)}
        title="Post loan repayment"
        subtitle={detail ? `${detail.account_no} · ${detail.member_name}` : ""}
        size="sm"
      >
        <form onSubmit={saveRepayment}>
          <ModalBody>
            <div className="stack">
              <InputNumber
                label="Amount received"
                min={0}
                step={0.01}
                required
                value={repayment.amount}
                onChange={(value) => setRepayment({ amount: value })}
                hint={`Outstanding principal ${formatMoney(detail?.outstanding_principal)} · interest ${formatMoney(detail?.outstanding_interest)}`}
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
                onClick={() => setRepayOpen(false)}
              />
            }
            right={<Button type="submit" label="Post repayment" loading={repaySaving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default LoanPortfolioPage;
