import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import TabPage from "@/components/TabPage";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputNumber from "@/components/InputNumber";
import InputText from "@/components/InputText";
import InputTextArea from "@/components/InputTextArea";
import DescriptionList from "@/components/DescriptionList";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiGet, apiPatch, apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconPlus } from "@/icons";

const CollectionsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: collections, loading, error, reload } = useApiData("collections", []);
  const { data: batches, loading: batchesLoading, reload: reloadBatches } = useApiData(
    "collections/batches",
    [],
  );
  const { data: methods, reload: reloadMethods } = useApiData("collections/payment-methods", []);
  const { data: accounts } = useApiData("accounts?pageSize=100", []);
  const { data: receipts, reload: reloadReceipts } = useApiData("receipts", []);
  const { data: summary, reload: reloadSummary } = useApiData("collections/daily-summary", []);

  const [collectOpen, setCollectOpen] = useState(false);
  const [form, setForm] = useState({ memberAccountId: "", amount: "", paymentMethod: "cash" });
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [handover, setHandover] = useState(null);
  const [actualAmount, setActualAmount] = useState("");
  const [remarks, setRemarks] = useState("");
  const [handoverSaving, setHandoverSaving] = useState(false);

  const [methodOpen, setMethodOpen] = useState(false);
  const [methodForm, setMethodForm] = useState({ name: "", code: "", requiresReference: false });
  const [methodSaving, setMethodSaving] = useState(false);

  const [receipt, setReceipt] = useState(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [printing, setPrinting] = useState(false);

  const accountOptions = (accounts || []).map((row) => ({
    label: `${row.account_no} · ${row.member_name}`,
    value: row.id,
  }));
  const methodOptions = (methods || []).map((row) => ({
    label: `${row.name} (${row.code})`,
    value: row.code?.toLowerCase() || row.name,
  }));

  const openCollect = () => {
    setForm({ memberAccountId: "", amount: "", paymentMethod: methodOptions[0]?.value || "cash" });
    setFormError(null);
    setCollectOpen(true);
  };

  const saveCollection = async (event) => {
    event.preventDefault();
    if (!form.memberAccountId || !(Number(form.amount) > 0)) {
      setFormError("Choose a member account and enter a positive amount.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("collections", {
        memberAccountId: form.memberAccountId,
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
      });
      setCollectOpen(false);
      showToast("Collection posted", { detail: formatMoney(form.amount), variant: "success" });
      await Promise.all([reload(), reloadBatches(), reloadReceipts(), reloadSummary()]);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openHandover = (batch) => {
    setActualAmount(String(batch.total_amount));
    setRemarks("");
    setHandover(batch);
  };

  const saveHandover = async (event) => {
    event.preventDefault();
    setHandoverSaving(true);
    try {
      await apiPost(`collections/batches/${handover.id}/handover`, {
        actualAmount: Number(actualAmount),
        remarks: remarks.trim() || undefined,
      });
      setHandover(null);
      showToast("Cash handover verified", { variant: "success" });
      await reloadBatches();
    } catch (err) {
      showToast("Could not complete handover", { detail: err.message, variant: "danger" });
    } finally {
      setHandoverSaving(false);
    }
  };

  const openMethod = () => {
    setMethodForm({ name: "", code: "", requiresReference: false });
    setMethodOpen(true);
  };

  const saveMethod = async (event) => {
    event.preventDefault();
    setMethodSaving(true);
    try {
      await apiPost("collections/payment-methods", {
        name: methodForm.name.trim(),
        code: methodForm.code.trim(),
        requiresReference: methodForm.requiresReference,
      });
      setMethodOpen(false);
      showToast("Payment method added", { detail: methodForm.code.toUpperCase(), variant: "success" });
      await reloadMethods();
    } catch (err) {
      showToast("Could not add payment method", { detail: err.message, variant: "danger" });
    } finally {
      setMethodSaving(false);
    }
  };

  const toggleMethod = async (row) => {
    try {
      await apiPatch(`collections/payment-methods/${row.id}`, { isActive: !row.is_active });
      await reloadMethods();
    } catch (err) {
      showToast("Could not update payment method", { detail: err.message, variant: "danger" });
    }
  };

  const openReceipt = async (row) => {
    setReceiptOpen(true);
    setReceipt(null);
    setReceiptLoading(true);
    try {
      setReceipt(await apiGet(`receipts/${row.id}`));
    } catch (err) {
      showToast("Could not load receipt", { detail: err.message, variant: "danger" });
      setReceiptOpen(false);
    } finally {
      setReceiptLoading(false);
    }
  };

  const printReceipt = async () => {
    if (!receipt) return;
    setPrinting(true);
    try {
      const updated = await apiPost(`receipts/${receipt.id}/print`, {});
      setReceipt(updated);
      await reloadReceipts();
      showToast("Receipt ready to print", {
        detail: `Copy ${updated.print_count}`,
        variant: "success",
      });
      setTimeout(() => window.print(), 100);
    } catch (err) {
      showToast("Could not print receipt", { detail: err.message, variant: "danger" });
    } finally {
      setPrinting(false);
    }
  };

  const tabs = [
    {
      id: "collections",
      label: "Collections",
      badge: collections?.length || 0,
      content: (
        <PageCard title="Field collections" subtitle="Every posted collection with its receipt">
          <PageToolbar
            left={<span className="text-muted">{collections?.length || 0} collections</span>}
            right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />}
          />
          <DataTable
            rows={collections || []}
            loading={loading}
            striped
            searchable
            pageSize={15}
            columns={[
              { key: "collection_date", header: "Date", body: (row) => formatDate(row.collection_date) },
              {
                key: "member_name",
                header: "Member",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{row.member_name}</span>
                    <span className="text-muted">{row.member_no} · {row.account_no}</span>
                  </div>
                ),
              },
              { key: "collection_type", header: "Type", body: (row) => titleCase(row.collection_type) },
              { key: "amount", header: "Amount", align: "right", body: (row) => formatMoney(row.amount) },
              { key: "payment_method", header: "Method", body: (row) => titleCase(row.payment_method) },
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
                  row.receipt_id ? (
                    <Row>
                      <Button
                        label="Receipt"
                        size="sm"
                        variant="neutral"
                        outlined
                        onClick={() => openReceipt({ id: row.receipt_id })}
                      />
                    </Row>
                  ) : null,
              },
            ]}
            emptyTitle="No collections"
            emptyDescription="Record the first field collection to open a batch."
          />
        </PageCard>
      ),
    },
    {
      id: "batches",
      label: "Batches",
      badge: batches?.length || 0,
      content: (
        <PageCard title="Collection batches" subtitle="Collector totals and cash handover">
          <PageToolbar
            left={<span className="text-muted">{batches?.length || 0} batches</span>}
            right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reloadBatches} />}
          />
          {error ? (
            <EmptyState title="Could not load batches" description={error} />
          ) : (
            <DataTable
              rows={batches || []}
              loading={batchesLoading}
              striped
              pageSize={15}
              columns={[
                { key: "batch_no", header: "Batch", sortable: true },
                { key: "collector_name", header: "Collector" },
                { key: "collection_date", header: "Date", body: (row) => formatDate(row.collection_date) },
                { key: "total_transactions", header: "Txns", align: "right" },
                { key: "total_amount", header: "Collected", align: "right", body: (row) => formatMoney(row.total_amount) },
                { key: "handed_over_amount", header: "Handed over", align: "right", body: (row) => formatMoney(row.handed_over_amount) },
                {
                  key: "difference_amount",
                  header: "Difference",
                  align: "right",
                  body: (row) => (
                    <span style={{ color: Number(row.difference_amount) === 0 ? undefined : "var(--danger)" }}>
                      {formatMoney(row.difference_amount)}
                    </span>
                  ),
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
                    ["open", "submitted"].includes(row.status) && hasPermission("collections:approve") ? (
                      <Row>
                        <Button label="Handover" size="sm" onClick={() => openHandover(row)} />
                      </Row>
                    ) : null,
                },
              ]}
              emptyTitle="No collection batches"
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "receipts",
      label: "Receipts",
      badge: receipts?.length || 0,
      content: (
        <PageCard title="Receipt register" subtitle="Issued receipts with print tracking">
          <PageToolbar
            left={<span className="text-muted">{receipts?.length || 0} receipts</span>}
            right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reloadReceipts} />}
          />
          <DataTable
            rows={receipts || []}
            striped
            searchable
            pageSize={15}
            columns={[
              { key: "receipt_no", header: "Receipt" },
              { key: "issued_date", header: "Issued", body: (row) => formatDate(row.issued_date) },
              {
                key: "member_name",
                header: "Member",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{row.member_name || "—"}</span>
                    <span className="text-muted">{row.member_no}</span>
                  </div>
                ),
              },
              { key: "amount", header: "Amount", align: "right", body: (row) => formatMoney(row.amount) },
              { key: "receipt_type", header: "Type", body: (row) => titleCase(row.receipt_type) },
              { key: "payment_method", header: "Method" },
              { key: "print_count", header: "Prints", align: "right" },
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
                    <Button label="Open" size="sm" variant="neutral" outlined onClick={() => openReceipt(row)} />
                  </Row>
                ),
              },
            ]}
            emptyTitle="No receipts"
          />
        </PageCard>
      ),
    },
    {
      id: "summary",
      label: "Daily summary",
      badge: summary?.length || 0,
      content: (
        <PageCard title="Daily collection summary" subtitle="Collector totals by day and collection type">
          <PageToolbar
            left={<span className="text-muted">{summary?.length || 0} collector-days</span>}
            right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reloadSummary} />}
          />
          <DataTable
            rows={summary || []}
            striped
            pageSize={15}
            columns={[
              { key: "collection_date", header: "Date", body: (row) => formatDate(row.collection_date) },
              { key: "collector_name", header: "Collector" },
              { key: "transaction_count", header: "Txns", align: "right" },
              { key: "savings_amount", header: "Savings", align: "right", body: (row) => formatMoney(row.savings_amount) },
              { key: "dps_amount", header: "DPS", align: "right", body: (row) => formatMoney(row.dps_amount) },
              { key: "fdr_amount", header: "FDR", align: "right", body: (row) => formatMoney(row.fdr_amount) },
              { key: "loan_amount", header: "Loans", align: "right", body: (row) => formatMoney(row.loan_amount) },
              { key: "total_amount", header: "Total", align: "right", body: (row) => formatMoney(row.total_amount) },
            ]}
            emptyTitle="No collections yet"
          />
        </PageCard>
      ),
    },
    {
      id: "methods",
      label: "Payment methods",
      badge: methods?.length || 0,
      content: (
        <PageCard
          title="Payment methods"
          subtitle="Cash, bank and mobile methods accepted by the society"
          actions={
            hasPermission("collections:create") && (
              <Button label="New method" icon={<IconPlus size={14} />} size="sm" onClick={openMethod} />
            )
          }
        >
          <DataTable
            rows={methods || []}
            striped
            pagination={false}
            columns={[
              { key: "name", header: "Method" },
              { key: "code", header: "Code" },
              {
                key: "requires_reference",
                header: "Reference required",
                body: (row) => (row.requires_reference ? "Yes" : "No"),
              },
              {
                key: "is_active",
                header: "Status",
                body: (row) => (
                  <Badge value={row.is_active ? "Active" : "Inactive"} variant={row.is_active ? "success" : "neutral"} size="sm" />
                ),
              },
              {
                key: "actions",
                header: "",
                align: "right",
                body: (row) =>
                  hasPermission("collections:create") ? (
                    <Row>
                      <Button
                        label={row.is_active ? "Disable" : "Enable"}
                        size="sm"
                        variant="neutral"
                        outlined
                        onClick={() => toggleMethod(row)}
                      />
                    </Row>
                  ) : null,
              },
            ]}
            emptyTitle="No payment methods"
          />
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Collections" }]} />
      <PageCard
        title="Collections & receipts"
        subtitle="Field collection, cash control and collector reconciliation"
        actions={
          hasPermission("collections:create") && (
            <Button label="Record collection" icon={<IconPlus size={14} />} onClick={openCollect} />
          )
        }
      >
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal open={collectOpen} onClose={() => setCollectOpen(false)} title="Record collection" subtitle="Posts a receipt and updates the member ledger" size="lg">
        <form onSubmit={saveCollection}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="grid">
              <div className="col-span-12">
                <Dropdown
                  label="Member account"
                  options={accountOptions}
                  value={form.memberAccountId}
                  onChange={(value) => setForm({ ...form, memberAccountId: value })}
                  placeholder="Search account"
                  required
                />
              </div>
              <div className="col-span-6">
                <InputNumber label="Amount" min={0} step={0.01} required value={form.amount} onChange={(value) => setForm({ ...form, amount: value })} />
              </div>
              <div className="col-span-6">
                <Dropdown
                  label="Payment method"
                  options={methodOptions}
                  value={form.paymentMethod}
                  onChange={(value) => setForm({ ...form, paymentMethod: value })}
                  searchable={false}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setCollectOpen(false)} />}
            right={<Button type="submit" label="Post collection" loading={saving} />}
          />
        </form>
      </Modal>

      <Modal open={Boolean(handover)} onClose={() => setHandover(null)} title="Cash handover" subtitle={handover ? `${handover.batch_no} · expected ${formatMoney(handover.total_amount)}` : ""} size="sm">
        <form onSubmit={saveHandover}>
          <ModalBody>
            <div className="stack">
              <InputNumber label="Actual amount received" min={0} step={0.01} required value={actualAmount} onChange={setActualAmount} />
              <InputTextArea label="Remarks" rows={2} value={remarks} onChange={setRemarks} />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setHandover(null)} />}
            right={<Button type="submit" label="Verify handover" loading={handoverSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={methodOpen}
        onClose={() => setMethodOpen(false)}
        title="New payment method"
        subtitle="Available in collection and receipt screens"
        size="sm"
      >
        <form onSubmit={saveMethod}>
          <ModalBody>
            <div className="stack">
              <InputText
                label="Name"
                required
                value={methodForm.name}
                onChange={(value) => setMethodForm({ ...methodForm, name: value })}
              />
              <InputText
                label="Code"
                required
                value={methodForm.code}
                onChange={(value) => setMethodForm({ ...methodForm, code: value })}
                hint="For example CASH, BKASH or BANK."
              />
              <Dropdown
                label="Reference required"
                options={[
                  { label: "No", value: "no" },
                  { label: "Yes", value: "yes" },
                ]}
                value={methodForm.requiresReference ? "yes" : "no"}
                onChange={(value) =>
                  setMethodForm({ ...methodForm, requiresReference: value === "yes" })
                }
                searchable={false}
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
                onClick={() => setMethodOpen(false)}
              />
            }
            right={<Button type="submit" label="Add method" loading={methodSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        title={receipt?.receipt_no || "Receipt"}
        subtitle={receipt?.society_name ? `${receipt.society_name} · ${receipt.branch_name}` : "Receipt detail"}
        size="md"
      >
        <ModalBody>
          {receiptLoading ? (
            <p className="text-muted">Loading receipt…</p>
          ) : receipt ? (
            <DescriptionList
              columns={2}
              items={[
                { label: "Receipt no", value: receipt.receipt_no },
                { label: "Issued", value: formatDate(receipt.issued_date) },
                { label: "Member", value: receipt.member_name || "—" },
                { label: "Member no", value: receipt.member_no },
                { label: "Amount", value: formatMoney(receipt.amount) },
                { label: "Type", value: titleCase(receipt.receipt_type) },
                { label: "Payment method", value: receipt.payment_method },
                { label: "Transaction", value: receipt.transaction_no },
                { label: "Issued by", value: receipt.issued_by_name },
                { label: "Print count", value: receipt.print_count },
                { label: "Status", value: titleCase(receipt.status) },
                { label: "Society code", value: receipt.society_code },
              ]}
            />
          ) : null}
        </ModalBody>
        <ModalFooter
          left={<Button label="Close" variant="neutral" outlined onClick={() => setReceiptOpen(false)} />}
          right={
            <Button
              label="Print receipt"
              loading={printing}
              disabled={!receipt || receipt.status !== "issued"}
              onClick={printReceipt}
            />
          }
        />
      </Modal>
    </div>
  );
};

export default CollectionsPage;
