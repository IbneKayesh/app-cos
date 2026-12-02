import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import DescriptionList from "@/components/DescriptionList";
import EmptyState from "@/components/EmptyState";
import InputTextArea from "@/components/InputTextArea";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import { apiGet, apiPost, apiRequest } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconEye } from "@/icons";

const TYPE_OPTIONS = [
  { label: "All types", value: "" },
  { label: "Deposit", value: "deposit" },
  { label: "Withdrawal", value: "withdrawal" },
  { label: "Loan disbursement", value: "loan_disbursement" },
  { label: "Loan repayment", value: "loan_repayment" },
  { label: "Reversal", value: "reversal" },
];

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Posted", value: "posted" },
  { label: "Reversed", value: "reversed" },
];

const TransactionsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, pageSize: 20, total: 0 });
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [detail, setDetail] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [reverseOpen, setReverseOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [reversing, setReversing] = useState(false);

  const load = useCallback(async () => {
    try {
      const query = new URLSearchParams({
        page: String(page),
        pageSize: "20",
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
      });
      const response = await apiRequest(`transactions?${query.toString()}`);
      setRows(response?.data || []);
      setMeta(response?.meta || { page, pageSize: 20, total: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, status, type]);

  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({
      page: String(page),
      pageSize: "20",
      ...(type ? { type } : {}),
      ...(status ? { status } : {}),
    });
    apiRequest(`transactions?${query.toString()}`)
      .then((response) => {
        if (!active) return;
        setRows(response?.data || []);
        setMeta(response?.meta || { page, pageSize: 20, total: 0 });
        setError(null);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, status, type]);

  const openDetail = async (row) => {
    setDetailOpen(true);
    setDetail(null);
    setDetailLoading(true);
    try {
      setDetail(await apiGet(`transactions/${row.id}`));
    } catch (err) {
      showToast("Could not load transaction", { detail: err.message, variant: "danger" });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const reverse = async (event) => {
    event.preventDefault();
    if (reason.trim().length < 3) {
      showToast("Enter a reversal reason", { variant: "danger" });
      return;
    }
    setReversing(true);
    try {
      await apiPost(`transactions/${detail.id}/reverse`, { reason: reason.trim() });
      showToast("Transaction reversed", { detail: detail.transaction_no, variant: "success" });
      setReverseOpen(false);
      setDetailOpen(false);
      await load();
    } catch (err) {
      showToast("Could not reverse transaction", { detail: err.message, variant: "danger" });
    } finally {
      setReversing(false);
    }
  };

  const columns = [
      {
        key: "transaction_no",
        header: "Transaction",
        sortable: true,
        body: (row) => (
          <div className="stack stack-sm">
            <span style={{ fontWeight: "bold" }}>{row.transaction_no}</span>
            <span className="text-muted">{formatDate(row.transaction_date)}</span>
          </div>
        ),
      },
      {
        key: "member_name",
        header: "Member",
        body: (row) => (
          <div className="stack stack-sm">
            <span>{row.member_name || "—"}</span>
            {row.member_no && <span className="text-muted">{row.member_no}</span>}
          </div>
        ),
      },
      {
        key: "transaction_type",
        header: "Type",
        body: (row) => titleCase(row.transaction_type),
      },
      {
        key: "payment_method",
        header: "Method",
        body: (row) => row.payment_method || "—",
      },
      {
        key: "amount",
        header: "Amount",
        align: "right",
        body: (row) => formatMoney(row.amount),
      },
      {
        key: "journal_no",
        header: "Journal",
        body: (row) => row.journal_no || "—",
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
              aria-label={`View ${row.transaction_no}`}
              onClick={() => openDetail(row)}
            />
          </Row>
        ),
      },
    ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Transactions" }]} />

      <PageCard
        title="Transactions"
        subtitle="Posted member money movements and their journals"
      >
        <PageToolbar
          left={
            <div className="row">
              <Dropdown
                options={TYPE_OPTIONS}
                value={type}
                onChange={(value) => {
                  setType(value);
                  setPage(1);
                }}
                searchable={false}
                placeholder="Type"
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
          right={<span className="text-muted">{meta.total} transactions</span>}
        />

        {error ? (
          <EmptyState
            title="Could not load transactions"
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
            emptyTitle="No transactions found"
            emptyDescription="Deposits, withdrawals and loan repayments will appear here."
          />
        )}
      </PageCard>

      <Modal
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={detail?.transaction_no || "Transaction"}
        subtitle={detail ? titleCase(detail.transaction_type) : "Transaction detail"}
        size="lg"
      >
        <ModalBody>
          {detailLoading ? (
            <p className="text-muted">Loading transaction…</p>
          ) : detail ? (
            <div className="stack">
              <DescriptionList
                columns={2}
                items={[
                  { label: "Date", value: formatDate(detail.transaction_date) },
                  { label: "Status", value: titleCase(detail.status) },
                  { label: "Member", value: detail.member_name || "—" },
                  { label: "Member no", value: detail.member_no || "—" },
                  { label: "Amount", value: formatMoney(detail.amount) },
                  { label: "Payment method", value: detail.payment_method || "—" },
                  { label: "Journal", value: detail.journal_no || "—" },
                  { label: "Reference", value: detail.reference_type || "—" },
                  { label: "Narration", value: detail.narration || "—" },
                ]}
              />

              <PageCard title="Member ledger lines" size="sm">
                <DataTable
                  rows={detail.details || []}
                  dense
                  pagination={false}
                  columns={[
                    { key: "account_no", header: "Account" },
                    { key: "product_category", header: "Product" },
                    {
                      key: "debit_amount",
                      header: "Debit",
                      align: "right",
                      body: (row) => formatMoney(row.debit_amount),
                    },
                    {
                      key: "credit_amount",
                      header: "Credit",
                      align: "right",
                      body: (row) => formatMoney(row.credit_amount),
                    },
                    { key: "description", header: "Description" },
                  ]}
                  emptyTitle="No ledger lines"
                />
              </PageCard>

              <PageCard title="Journal lines" size="sm">
                <DataTable
                  rows={detail.journalLines || []}
                  dense
                  pagination={false}
                  columns={[
                    { key: "account_code", header: "Code" },
                    { key: "account_name", header: "Account" },
                    {
                      key: "debit",
                      header: "Debit",
                      align: "right",
                      body: (row) => formatMoney(row.debit),
                    },
                    {
                      key: "credit",
                      header: "Credit",
                      align: "right",
                      body: (row) => formatMoney(row.credit),
                    },
                    { key: "description", header: "Description" },
                  ]}
                  emptyTitle="No journal lines"
                />
              </PageCard>

              {(detail.receipts || []).length > 0 && (
                <PageCard title="Receipts" size="sm">
                  <DataTable
                    rows={detail.receipts}
                    dense
                    pagination={false}
                    columns={[
                      { key: "receipt_no", header: "Receipt" },
                      { key: "receipt_type", header: "Type" },
                      { key: "status", header: "Status" },
                      {
                        key: "amount",
                        header: "Amount",
                        align: "right",
                        body: (row) => formatMoney(row.amount),
                      },
                    ]}
                  />
                </PageCard>
              )}
            </div>
          ) : null}
        </ModalBody>
        <ModalFooter
          left={
            detail?.status === "posted" && hasPermission("transactions:approve") ? (
              <Button
                label="Reverse transaction"
                variant="danger"
                outlined
                onClick={() => {
                  setReason("");
                  setReverseOpen(true);
                }}
              />
            ) : null
          }
          right={<Button label="Close" variant="neutral" outlined onClick={() => setDetailOpen(false)} />}
        />
      </Modal>

      <Modal
        open={reverseOpen}
        onClose={() => setReverseOpen(false)}
        title="Reverse transaction"
        subtitle={detail ? `${detail.transaction_no} · ${formatMoney(detail.amount)}` : ""}
        size="sm"
        variant="danger"
      >
        <form onSubmit={reverse}>
          <ModalBody>
            <InputTextArea
              label="Reason"
              rows={3}
              required
              value={reason}
              onChange={setReason}
              hint="The reversal is linked to the original and the history is preserved."
            />
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setReverseOpen(false)} />}
            right={<Button type="submit" label="Reverse" variant="danger" loading={reversing} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default TransactionsPage;
