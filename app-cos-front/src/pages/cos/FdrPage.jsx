import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import InputSwitch from "@/components/InputSwitch";
import DescriptionList from "@/components/DescriptionList";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiGet, apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconEye, IconPlus } from "@/icons";

const PAYOUTS = ["at_maturity", "monthly", "quarterly"].map((value) => ({
  label: titleCase(value),
  value,
}));
const COMPOUNDING = ["monthly", "quarterly", "yearly"].map((value) => ({
  label: titleCase(value),
  value,
}));

const emptyForm = {
  memberId: "",
  productTypeId: "",
  principalAmount: "100000",
  durationMonths: "12",
  profitRate: "8",
  payoutFrequency: "at_maturity",
  compoundingFrequency: "quarterly",
  autoRenew: false,
  startDate: new Date().toISOString().slice(0, 10),
};

const FdrPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: rows, loading, error, reload } = useApiData("fdr", []);
  const { data: members } = useApiData("members?pageSize=100", []);
  const { data: products } = useApiData("products", []);

  const [openOpen, setOpenOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [action, setAction] = useState(null);
  const [renewForm, setRenewForm] = useState({ durationMonths: "12", profitRate: "8" });
  const [working, setWorking] = useState(false);

  const fdrRows = Array.isArray(rows) ? rows : [];
  const memberOptions = (members || []).map((row) => ({
    label: `${row.member_no} · ${row.name_en}`,
    value: row.id,
  }));
  const productOptions = (products || [])
    .filter((row) => row.product_category === "FDR")
    .map((row) => ({ label: row.name_en, value: row.id }));

  const openForm = () => {
    setForm(emptyForm);
    setFormError(null);
    setOpenOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.memberId || !form.productTypeId) {
      setFormError("Choose a member and an FDR product.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await apiPost("fdr", {
        ...form,
        principalAmount: Number(form.principalAmount),
        durationMonths: Number(form.durationMonths),
        profitRate: Number(form.profitRate) / 100,
      });
      setOpenOpen(false);
      showToast("FDR opened", { detail: created.account_no, variant: "success" });
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (row) => {
    setDetail({ ...row, schedules: [] });
    setDetailLoading(true);
    try {
      const loaded = await apiGet(`fdr/${row.id}`);
      setDetail(loaded);
      setRenewForm({
        durationMonths: String(loaded.duration || 12),
        profitRate: String((Number(loaded.profit_rate) * 100).toFixed(2)),
      });
    } catch (err) {
      showToast("Could not load FDR", { detail: err.message, variant: "danger" });
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const refreshDetail = async () => {
    if (!detail?.id) return;
    setDetail(await apiGet(`fdr/${detail.id}`));
    await reload();
  };

  const payProfit = async () => {
    setWorking(true);
    try {
      await apiPost(`fdr/${detail.id}/profit`, {});
      showToast("FDR profit paid", { variant: "success" });
      await refreshDetail();
    } catch (err) {
      showToast("Could not pay profit", { detail: err.message, variant: "danger" });
    } finally {
      setWorking(false);
    }
  };

  const renew = async (event) => {
    event.preventDefault();
    setWorking(true);
    try {
      await apiPost(`fdr/${detail.id}/renew`, {
        durationMonths: Number(renewForm.durationMonths),
        profitRate: Number(renewForm.profitRate) / 100,
      });
      setAction(null);
      showToast("FDR renewed", { variant: "success" });
      await refreshDetail();
    } catch (err) {
      showToast("Could not renew FDR", { detail: err.message, variant: "danger" });
    } finally {
      setWorking(false);
    }
  };

  const withdraw = async () => {
    if (!window.confirm(`Encash FDR ${detail.account_no}? This closes the account.`)) return;
    setWorking(true);
    try {
      await apiPost(`fdr/${detail.id}/withdraw`, {});
      showToast("FDR encashed", { variant: "success" });
      await refreshDetail();
    } catch (err) {
      showToast("Could not encash FDR", { detail: err.message, variant: "danger" });
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "FDR" }]} />

      <PageCard
        title="Fixed deposit receipts"
        subtitle="Principal, profit schedules, renewals and encashment"
        actions={
          hasPermission("fdr:create") && (
            <Button label="Open FDR" icon={<IconPlus size={14} />} onClick={openForm} />
          )
        }
      >
        <PageToolbar
          left={<span className="text-muted">{fdrRows.length} FDR accounts</span>}
          right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />}
        />
        {error ? (
          <EmptyState
            title="Could not load FDR accounts"
            description={error}
            action={<Button label="Retry" size="sm" onClick={reload} />}
          />
        ) : (
          <DataTable
            rows={fdrRows}
            loading={loading}
            striped
            searchable
            pageSize={15}
            columns={[
              {
                key: "account_no",
                header: "FDR account",
                sortable: true,
                body: (row) => (
                  <div className="stack stack-sm">
                    <span style={{ fontWeight: "bold" }}>{row.account_no}</span>
                    <span className="text-muted">{row.member_name}</span>
                  </div>
                ),
              },
              {
                key: "principal_amount",
                header: "Principal",
                align: "right",
                body: (row) => formatMoney(row.principal_amount),
              },
              {
                key: "profit_rate",
                header: "Rate",
                align: "right",
                body: (row) => `${(Number(row.profit_rate) * 100).toFixed(2)}%`,
              },
              {
                key: "maturity_date",
                header: "Maturity",
                body: (row) => formatDate(row.maturity_date),
              },
              {
                key: "expected_maturity_amount",
                header: "Expected",
                align: "right",
                body: (row) => formatMoney(row.expected_maturity_amount),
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
            ]}
            emptyTitle="No FDR accounts"
            emptyDescription="Open an FDR to generate its profit schedule."
          />
        )}
      </PageCard>

      <Modal
        open={openOpen}
        onClose={() => setOpenOpen(false)}
        title="Open FDR"
        subtitle="The profit schedule is generated from the rate and payout frequency"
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
              <div className="col-span-8">
                <Dropdown
                  label="Member"
                  options={memberOptions}
                  value={form.memberId}
                  onChange={(value) => setForm({ ...form, memberId: value })}
                  placeholder="Search member"
                  required
                />
              </div>
              <div className="col-span-4">
                <Dropdown
                  label="FDR product"
                  options={productOptions}
                  value={form.productTypeId}
                  onChange={(value) => setForm({ ...form, productTypeId: value })}
                  required
                />
              </div>
              <div className="col-span-3">
                <InputNumber
                  label="Principal"
                  min={0}
                  required
                  value={form.principalAmount}
                  onChange={(value) => setForm({ ...form, principalAmount: value })}
                />
              </div>
              <div className="col-span-3">
                <InputNumber
                  label="Duration (months)"
                  min={1}
                  required
                  value={form.durationMonths}
                  onChange={(value) => setForm({ ...form, durationMonths: value })}
                />
              </div>
              <div className="col-span-3">
                <InputNumber
                  label="Profit rate (%)"
                  min={0}
                  step={0.01}
                  value={form.profitRate}
                  onChange={(value) => setForm({ ...form, profitRate: value })}
                />
              </div>
              <div className="col-span-3">
                <InputCalendar
                  label="Start date"
                  value={form.startDate}
                  onChange={(value) => setForm({ ...form, startDate: value })}
                />
              </div>
              <div className="col-span-4">
                <Dropdown
                  label="Profit payout"
                  options={PAYOUTS}
                  value={form.payoutFrequency}
                  onChange={(value) => setForm({ ...form, payoutFrequency: value })}
                  searchable={false}
                />
              </div>
              <div className="col-span-4">
                <Dropdown
                  label="Compounding"
                  options={COMPOUNDING}
                  value={form.compoundingFrequency}
                  onChange={(value) => setForm({ ...form, compoundingFrequency: value })}
                  searchable={false}
                />
              </div>
              <div className="col-span-4">
                <InputSwitch
                  label="Auto renew"
                  checked={form.autoRenew}
                  onChange={(checked) => setForm({ ...form, autoRenew: checked })}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setOpenOpen(false)} />}
            right={<Button type="submit" label="Open FDR" loading={saving} />}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `${detail.account_no} · ${detail.member_name}` : "FDR account"}
        subtitle={detailLoading ? "Loading schedule…" : detail?.product_name}
        size="xl"
      >
        <ModalBody>
          {detail && (
            <div className="stack">
              <DescriptionList
                columns={3}
                items={[
                  { label: "Principal", value: formatMoney(detail.principal_amount) },
                  { label: "Rate", value: `${(Number(detail.profit_rate) * 100).toFixed(2)}%` },
                  { label: "Payout", value: titleCase(detail.payout_frequency) },
                  { label: "Start", value: formatDate(detail.start_date) },
                  { label: "Maturity", value: formatDate(detail.maturity_date) },
                  { label: "Expected", value: formatMoney(detail.expected_maturity_amount) },
                  { label: "Profit paid", value: formatMoney(detail.paid_profit) },
                  { label: "Profit pending", value: formatMoney(detail.pending_profit) },
                  { label: "Status", value: titleCase(detail.status) },
                ]}
              />
              <PageCard title="Profit schedule" size="sm">
                <DataTable
                  rows={detail.schedules || []}
                  loading={detailLoading}
                  dense
                  pagination={false}
                  columns={[
                    { key: "period_start", header: "From", body: (row) => formatDate(row.period_start) },
                    { key: "period_end", header: "To", body: (row) => formatDate(row.period_end) },
                    { key: "profit_amount", header: "Profit", align: "right", body: (row) => formatMoney(row.profit_amount) },
                    { key: "payment_date", header: "Paid on", body: (row) => formatDate(row.payment_date) },
                    {
                      key: "status",
                      header: "Status",
                      body: (row) => (
                        <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                      ),
                    },
                  ]}
                  emptyTitle="No profit schedule"
                />
              </PageCard>
            </div>
          )}
        </ModalBody>
        <ModalFooter
          left={<Button label="Close" variant="neutral" outlined onClick={() => setDetail(null)} />}
          right={
            detail &&
            detail.status === "active" && (
              <>
                {hasPermission("fdr:update") && (
                  <>
                    <Button label="Pay profit" variant="neutral" outlined loading={working} onClick={payProfit} />
                    <Button label="Renew" variant="neutral" outlined onClick={() => setAction("renew")} />
                  </>
                )}
                {hasPermission("fdr:approve") && (
                  <Button label="Encash" variant="danger" loading={working} onClick={withdraw} />
                )}
              </>
            )
          }
        />
      </Modal>

      <Modal
        open={action === "renew"}
        onClose={() => setAction(null)}
        title="Renew FDR"
        subtitle="Renew only becomes available at maturity"
        size="sm"
      >
        <form onSubmit={renew}>
          <ModalBody>
            <div className="stack">
              <InputNumber
                label="New duration (months)"
                min={1}
                value={renewForm.durationMonths}
                onChange={(value) => setRenewForm({ ...renewForm, durationMonths: value })}
              />
              <InputNumber
                label="New profit rate (%)"
                min={0}
                step={0.01}
                value={renewForm.profitRate}
                onChange={(value) => setRenewForm({ ...renewForm, profitRate: value })}
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setAction(null)} />}
            right={<Button type="submit" label="Renew" loading={working} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default FdrPage;
