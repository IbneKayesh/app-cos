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
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import DescriptionList from "@/components/DescriptionList";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiGet, apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconEye, IconPlus } from "@/icons";

const FREQUENCIES = ["daily", "weekly", "monthly", "half-yearly", "yearly"].map((value) => ({
  label: titleCase(value),
  value,
}));

const emptyForm = {
  memberId: "",
  productTypeId: "",
  installmentAmount: "1000",
  frequency: "monthly",
  durationMonths: "12",
  profitRate: "6",
  startDate: new Date().toISOString().slice(0, 10),
};

const DpsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: rows, loading, error, reload } = useApiData("dps", []);
  const { data: members } = useApiData("members?pageSize=100", []);
  const { data: products } = useApiData("products", []);

  const [openOpen, setOpenOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [collectOpen, setCollectOpen] = useState(false);
  const [collectAmount, setCollectAmount] = useState("");
  const [collecting, setCollecting] = useState(false);
  const [settling, setSettling] = useState(false);

  const dpsRows = Array.isArray(rows) ? rows : [];
  const memberOptions = (members || []).map((row) => ({
    label: `${row.member_no} · ${row.name_en}`,
    value: row.id,
  }));
  const productOptions = (products || [])
    .filter((row) => row.product_category === "DPS")
    .map((row) => ({ label: row.name_en, value: row.id }));

  const nextDue = useMemo(
    () => detail?.schedules?.find((schedule) => schedule.status !== "paid") || null,
    [detail],
  );

  const openForm = () => {
    setForm(emptyForm);
    setFormError(null);
    setOpenOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.memberId || !form.productTypeId) {
      setFormError("Choose a member and a DPS product.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await apiPost("dps", {
        ...form,
        installmentAmount: Number(form.installmentAmount),
        durationMonths: Number(form.durationMonths),
        profitRate: Number(form.profitRate) / 100,
      });
      setOpenOpen(false);
      showToast("DPS account opened", { detail: created.account_no, variant: "success" });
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
      setDetail(await apiGet(`dps/${row.id}`));
    } catch (err) {
      showToast("Could not load DPS account", { detail: err.message, variant: "danger" });
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const refreshDetail = async () => {
    if (!detail?.id) return;
    setDetail(await apiGet(`dps/${detail.id}`));
    await reload();
  };

  const openCollect = () => {
    const remaining = nextDue
      ? Number(nextDue.due_amount) - Number(nextDue.paid_amount)
      : detail?.installment_amount;
    setCollectAmount(String(remaining || detail?.installment_amount || ""));
    setCollectOpen(true);
  };

  const collect = async (event) => {
    event.preventDefault();
    const value = Number(collectAmount);
    if (!(value > 0)) {
      showToast("Enter a positive installment amount", { variant: "danger" });
      return;
    }
    setCollecting(true);
    try {
      await apiPost(`dps/${detail.id}/collect`, { amount: value });
      setCollectOpen(false);
      showToast("Installment collected", { detail: formatMoney(value), variant: "success" });
      await refreshDetail();
    } catch (err) {
      showToast("Could not collect installment", { detail: err.message, variant: "danger" });
    } finally {
      setCollecting(false);
    }
  };

  const settle = async () => {
    if (!detail) return;
    if (!window.confirm(`Settle DPS ${detail.account_no} at maturity?`)) return;
    setSettling(true);
    try {
      await apiPost(`dps/${detail.id}/maturity`, {});
      showToast("DPS matured and settled", { variant: "success" });
      await refreshDetail();
    } catch (err) {
      showToast("Could not settle DPS", { detail: err.message, variant: "danger" });
    } finally {
      setSettling(false);
    }
  };

  const matured =
    detail?.maturity_date && new Date(detail.maturity_date) <= new Date() && detail.status === "active";

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "DPS" }]} />

      <PageCard
        title="Deposit pension scheme"
        subtitle="Installment schedules, dues and maturity"
        actions={
          hasPermission("dps:create") && (
            <Button label="Open DPS" icon={<IconPlus size={14} />} onClick={openForm} />
          )
        }
      >
        <PageToolbar
          left={<span className="text-muted">{dpsRows.length} DPS accounts</span>}
          right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />}
        />
        {error ? (
          <EmptyState
            title="Could not load DPS accounts"
            description={error}
            action={<Button label="Retry" size="sm" onClick={reload} />}
          />
        ) : (
          <DataTable
            rows={dpsRows}
            loading={loading}
            striped
            searchable
            pageSize={15}
            columns={[
              {
                key: "account_no",
                header: "DPS account",
                sortable: true,
                body: (row) => (
                  <div className="stack stack-sm">
                    <span style={{ fontWeight: "bold" }}>{row.account_no}</span>
                    <span className="text-muted">{row.member_name}</span>
                  </div>
                ),
              },
              {
                key: "installment_amount",
                header: "Installment",
                align: "right",
                body: (row) => `${formatMoney(row.installment_amount)} ${row.frequency}`,
              },
              {
                key: "total_paid",
                header: "Paid",
                align: "right",
                body: (row) => formatMoney(row.total_paid),
              },
              {
                key: "next_due_date",
                header: "Next due",
                body: (row) => formatDate(row.next_due_date),
              },
              {
                key: "maturity_date",
                header: "Maturity",
                body: (row) => formatDate(row.maturity_date),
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
            emptyTitle="No DPS accounts"
            emptyDescription="Open a DPS account to generate its installment schedule."
          />
        )}
      </PageCard>

      <Modal
        open={openOpen}
        onClose={() => setOpenOpen(false)}
        title="Open DPS account"
        subtitle="The installment schedule is generated automatically"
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
                  label="DPS product"
                  options={productOptions}
                  value={form.productTypeId}
                  onChange={(value) => setForm({ ...form, productTypeId: value })}
                  required
                />
              </div>
              <div className="col-span-3">
                <InputNumber
                  label="Installment"
                  min={0}
                  required
                  value={form.installmentAmount}
                  onChange={(value) => setForm({ ...form, installmentAmount: value })}
                />
              </div>
              <div className="col-span-3">
                <Dropdown
                  label="Frequency"
                  options={FREQUENCIES}
                  value={form.frequency}
                  onChange={(value) => setForm({ ...form, frequency: value })}
                  searchable={false}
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
              <div className="col-span-4">
                <InputCalendar
                  label="Start date"
                  value={form.startDate}
                  onChange={(value) => setForm({ ...form, startDate: value })}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setOpenOpen(false)} />}
            right={<Button type="submit" label="Open DPS" loading={saving} />}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail ? `${detail.account_no} · ${detail.member_name}` : "DPS account"}
        subtitle={detailLoading ? "Loading schedule…" : `${detail?.open_installments ?? 0} installments open`}
        size="xl"
      >
        <ModalBody>
          {detail && (
            <div className="stack">
              <DescriptionList
                columns={3}
                items={[
                  { label: "Installment", value: formatMoney(detail.installment_amount) },
                  { label: "Frequency", value: titleCase(detail.frequency) },
                  { label: "Total installments", value: detail.total_installments },
                  { label: "Paid to date", value: formatMoney(detail.total_paid) },
                  { label: "Expected maturity", value: formatMoney(detail.expected_maturity_amount) },
                  { label: "Maturity date", value: formatDate(detail.maturity_date) },
                  { label: "Next due", value: nextDue ? `${formatDate(nextDue.due_date)} · ${formatMoney(Number(nextDue.due_amount) - Number(nextDue.paid_amount))}` : "None" },
                  { label: "Status", value: titleCase(detail.status) },
                ]}
              />
              <PageCard title="Installment schedule" size="sm">
                <DataTable
                  rows={detail.schedules || []}
                  loading={detailLoading}
                  dense
                  pagination={false}
                  columns={[
                    { key: "installment_no", header: "#", align: "right" },
                    { key: "due_date", header: "Due", body: (row) => formatDate(row.due_date) },
                    { key: "due_amount", header: "Amount", align: "right", body: (row) => formatMoney(row.due_amount) },
                    { key: "paid_amount", header: "Paid", align: "right", body: (row) => formatMoney(row.paid_amount) },
                    { key: "paid_date", header: "Paid on", body: (row) => formatDate(row.paid_date) },
                    {
                      key: "status",
                      header: "Status",
                      body: (row) => (
                        <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                      ),
                    },
                  ]}
                  emptyTitle="No installments"
                />
              </PageCard>
            </div>
          )}
        </ModalBody>
        <ModalFooter
          left={<Button label="Close" variant="neutral" outlined onClick={() => setDetail(null)} />}
          right={
            detail && (
              <>
                {hasPermission("dps:create") && !matured && detail.status === "active" && (
                  <Button label="Collect installment" onClick={openCollect} />
                )}
                {hasPermission("dps:approve") && matured && (
                  <Button label="Settle maturity" loading={settling} onClick={settle} />
                )}
              </>
            )
          }
        />
      </Modal>

      <Modal
        open={collectOpen}
        onClose={() => setCollectOpen(false)}
        title="Collect installment"
        subtitle={nextDue ? `Installment ${nextDue.installment_no} · due ${formatDate(nextDue.due_date)}` : ""}
        size="sm"
      >
        <form onSubmit={collect}>
          <ModalBody>
            <InputNumber
              label="Amount"
              min={0}
              step={0.01}
              required
              value={collectAmount}
              onChange={setCollectAmount}
              hint={nextDue ? `Remaining: ${formatMoney(Number(nextDue.due_amount) - Number(nextDue.paid_amount))}` : null}
            />
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setCollectOpen(false)} />}
            right={<Button type="submit" label="Collect" loading={collecting} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default DpsPage;
