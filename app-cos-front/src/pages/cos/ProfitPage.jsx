import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable from "@/components/DataTable";
import TabPage from "@/components/TabPage";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputText from "@/components/InputText";
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import InputSwitch from "@/components/InputSwitch";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconPlus } from "@/icons";

const METHODS = ["share_based", "savings_based", "formula"].map((value) => ({
  label: titleCase(value),
  value,
}));

const ProfitPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: periods, loading: periodsLoading, error: periodsError, reload: reloadPeriods } =
    useApiData("profit/periods", []);
  const { data: reserves, loading: reservesLoading, reload: reloadReserves } = useApiData(
    "profit/reserves",
    [],
  );
  const { data: calculations, loading: calculationsLoading, reload: reloadCalculations } = useApiData(
    "profit/calculations",
    [],
  );
  const { data: years } = useApiData("society/financial-years", []);
  const { data: coa } = useApiData("accounting/coa", []);

  const [modal, setModal] = useState(null);
  const [periodForm, setPeriodForm] = useState({
    financialYearId: "",
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
  });
  const [reserveForm, setReserveForm] = useState({
    fundCode: "",
    nameEn: "",
    nameBn: "",
    accountId: "",
    allocationPercentage: "10",
    isMandatory: false,
  });
  const [calcForm, setCalcForm] = useState({ profitPeriodId: "", calculationMethod: "share_based" });
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const yearOptions = (years || []).map((row) => ({ label: row.year_name, value: row.id }));
  const periodOptions = (periods || [])
    .filter((row) => ["calculated", "approved"].includes(row.status))
    .map((row) => ({
      label: `${row.year_name || "Period"} · ${formatDate(row.start_date)} – ${formatDate(row.end_date)}`,
      value: row.id,
    }));
  const equityOptions = (coa || [])
    .filter((row) => !row.is_group && row.account_type === "EQUITY")
    .map((row) => ({ label: `${row.account_code} · ${row.name_en}`, value: row.id }));

  const open = (kind) => {
    setFormError(null);
    setModal(kind);
  };

  const savePeriod = async (event) => {
    event.preventDefault();
    if (!periodForm.financialYearId) {
      setFormError("Choose a financial year.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await apiPost("profit/periods", periodForm);
      showToast("Profit period calculated", {
        detail: `Surplus ${formatMoney(created.net_surplus)}`,
        variant: "success",
      });
      setModal(null);
      await reloadPeriods();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveReserve = async (event) => {
    event.preventDefault();
    if (!reserveForm.fundCode.trim() || !reserveForm.nameEn.trim() || !reserveForm.accountId) {
      setFormError("Fund code, name and ledger account are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("profit/reserves", {
        ...reserveForm,
        nameBn: reserveForm.nameBn.trim() || undefined,
        allocationPercentage: Number(reserveForm.allocationPercentage),
      });
      showToast("Reserve fund created", { detail: reserveForm.nameEn, variant: "success" });
      setModal(null);
      await reloadReserves();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveCalculation = async (event) => {
    event.preventDefault();
    if (!calcForm.profitPeriodId) {
      setFormError("Choose a calculated profit period.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("profit/calculations", calcForm);
      showToast("Member profit calculated", { variant: "success" });
      setModal(null);
      await reloadCalculations();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "periods",
      label: "Profit periods",
      badge: periods?.length || 0,
      content: (
        <PageCard title="Profit periods" subtitle="Income, expenses and distributable surplus by period">
          <PageToolbar
            left={<span className="text-muted">{periods?.length || 0} periods</span>}
            right={
              hasPermission("profit:create") && (
                <Button label="Calculate period" icon={<IconPlus size={14} />} onClick={() => open("period")} />
              )
            }
          />
          {periodsError ? (
            <EmptyState title="Could not load profit periods" description={periodsError} />
          ) : (
            <DataTable
              rows={periods || []}
              loading={periodsLoading}
              striped
              pageSize={12}
              columns={[
                { key: "year_name", header: "Financial year" },
                {
                  key: "period",
                  header: "Period",
                  body: (row) => `${formatDate(row.start_date)} – ${formatDate(row.end_date)}`,
                },
                { key: "total_income", header: "Income", align: "right", body: (row) => formatMoney(row.total_income) },
                { key: "total_expenses", header: "Expenses", align: "right", body: (row) => formatMoney(row.total_expenses) },
                { key: "net_surplus", header: "Net surplus", align: "right", body: (row) => formatMoney(row.net_surplus) },
                {
                  key: "distributable_surplus",
                  header: "Distributable",
                  align: "right",
                  body: (row) => formatMoney(row.distributable_surplus),
                },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No profit periods"
              emptyDescription="Calculate a period after closing its income and expense journals."
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "reserves",
      label: "Reserve funds",
      badge: reserves?.length || 0,
      content: (
        <PageCard title="Reserve funds" subtitle="Mandatory and voluntary allocations from surplus">
          <PageToolbar
            left={<span className="text-muted">{reserves?.length || 0} funds</span>}
            right={
              hasPermission("profit:create") && (
                <Button label="New reserve" icon={<IconPlus size={14} />} onClick={() => open("reserve")} />
              )
            }
          />
          <DataTable
            rows={reserves || []}
            loading={reservesLoading}
            striped
            pagination={false}
            columns={[
              { key: "fund_code", header: "Code" },
              { key: "name_en", header: "Fund" },
              { key: "allocation_percentage", header: "Allocation", align: "right", body: (row) => `${row.allocation_percentage}%` },
              {
                key: "is_mandatory",
                header: "Mandatory",
                body: (row) => (row.is_mandatory ? "Yes" : "No"),
              },
              {
                key: "is_active",
                header: "Status",
                body: (row) => (
                  <Badge value={row.is_active ? "Active" : "Inactive"} variant={row.is_active ? "success" : "neutral"} size="sm" />
                ),
              },
            ]}
            emptyTitle="No reserve funds"
          />
        </PageCard>
      ),
    },
    {
      id: "calculations",
      label: "Member allocation",
      badge: calculations?.length || 0,
      content: (
        <PageCard title="Profit calculations" subtitle="Member-level allocations generated from a profit period">
          <PageToolbar
            left={<span className="text-muted">{calculations?.length || 0} calculations</span>}
            right={
              hasPermission("profit:create") && (
                <Button label="New calculation" icon={<IconPlus size={14} />} onClick={() => open("calculation")} />
              )
            }
          />
          <DataTable
            rows={calculations || []}
            loading={calculationsLoading}
            striped
            pageSize={12}
            columns={[
              {
                key: "period",
                header: "Period",
                body: (row) => `${formatDate(row.start_date)} – ${formatDate(row.end_date)}`,
              },
              { key: "calculation_method", header: "Method", body: (row) => titleCase(row.calculation_method) },
              { key: "total_eligible_members", header: "Members", align: "right" },
              { key: "total_eligible_balance", header: "Eligible base", align: "right", body: (row) => formatMoney(row.total_eligible_balance) },
              { key: "total_calculated_profit", header: "Profit", align: "right", body: (row) => formatMoney(row.total_calculated_profit) },
              {
                key: "status",
                header: "Status",
                body: (row) => (
                  <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                ),
              },
              { key: "calculated_at", header: "Calculated", body: (row) => formatDate(row.calculated_at) },
            ]}
            emptyTitle="No calculations"
            emptyDescription="Calculate member allocations from a calculated profit period."
          />
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Profit distribution" }]} />
      <PageCard title="Profit, reserves & distribution" subtitle="Surplus calculation, reserves and member allocation">
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal open={modal === "period"} onClose={() => setModal(null)} title="Calculate profit period" subtitle="Uses posted income and expense journals" size="sm">
        <form onSubmit={savePeriod}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <Dropdown label="Financial year" options={yearOptions} value={periodForm.financialYearId} onChange={(value) => setPeriodForm({ ...periodForm, financialYearId: value })} required />
              <InputCalendar label="Period start" value={periodForm.startDate} onChange={(value) => setPeriodForm({ ...periodForm, startDate: value })} />
              <InputCalendar label="Period end" value={periodForm.endDate} onChange={(value) => setPeriodForm({ ...periodForm, endDate: value })} />
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />} right={<Button type="submit" label="Calculate" loading={saving} />} />
        </form>
      </Modal>

      <Modal open={modal === "reserve"} onClose={() => setModal(null)} title="New reserve fund" subtitle="Links a share of surplus to an equity ledger" size="sm">
        <form onSubmit={saveReserve}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <InputText label="Fund code" required value={reserveForm.fundCode} onChange={(value) => setReserveForm({ ...reserveForm, fundCode: value })} />
              <InputText label="Name (English)" required value={reserveForm.nameEn} onChange={(value) => setReserveForm({ ...reserveForm, nameEn: value })} />
              <InputText label="Name (Bangla)" value={reserveForm.nameBn} onChange={(value) => setReserveForm({ ...reserveForm, nameBn: value })} />
              <Dropdown label="Equity ledger" options={equityOptions} value={reserveForm.accountId} onChange={(value) => setReserveForm({ ...reserveForm, accountId: value })} required />
              <InputNumber label="Allocation (%)" min={0} max={100} step={0.01} value={reserveForm.allocationPercentage} onChange={(value) => setReserveForm({ ...reserveForm, allocationPercentage: value })} />
              <InputSwitch label="Mandatory reserve" checked={reserveForm.isMandatory} onChange={(checked) => setReserveForm({ ...reserveForm, isMandatory: checked })} />
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />} right={<Button type="submit" label="Create fund" loading={saving} />} />
        </form>
      </Modal>

      <Modal open={modal === "calculation"} onClose={() => setModal(null)} title="Calculate member profit" subtitle="Creates one allocation per eligible member" size="sm">
        <form onSubmit={saveCalculation}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <Dropdown label="Profit period" options={periodOptions} value={calcForm.profitPeriodId} onChange={(value) => setCalcForm({ ...calcForm, profitPeriodId: value })} required />
              <Dropdown label="Calculation method" options={METHODS} value={calcForm.calculationMethod} onChange={(value) => setCalcForm({ ...calcForm, calculationMethod: value })} searchable={false} />
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />} right={<Button type="submit" label="Calculate" loading={saving} />} />
        </form>
      </Modal>
    </div>
  );
};

export default ProfitPage;
