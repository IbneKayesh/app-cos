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
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import DescriptionList from "@/components/DescriptionList";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconPlus } from "@/icons";

const emptyAccount = {
  memberId: "",
  productTypeId: "",
  minimumBalance: "500",
  openingDeposit: "0",
  profitRate: "6",
  withdrawalLimit: "50000",
  openingDate: new Date().toISOString().slice(0, 10),
};

const SavingsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: accounts, loading, error, reload } = useApiData("accounts?pageSize=100", []);
  const { data: members } = useApiData("members?pageSize=100", []);
  const { data: products } = useApiData("products", []);

  const [openOpen, setOpenOpen] = useState(false);
  const [form, setForm] = useState(emptyAccount);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [money, setMoney] = useState(null);
  const [amount, setAmount] = useState("");
  const [narration, setNarration] = useState("");
  const [moneySaving, setMoneySaving] = useState(false);

  const [profitAccount, setProfitAccount] = useState(null);
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState(new Date().toISOString().slice(0, 10));
  const [profitResult, setProfitResult] = useState(null);
  const [profitSaving, setProfitSaving] = useState(false);

  const savingsAccounts = useMemo(
    () => (Array.isArray(accounts) ? accounts : []).filter((row) => row.product_category === "SAVINGS"),
    [accounts],
  );
  const memberOptions = (members || []).map((row) => ({
    label: `${row.member_no} · ${row.name_en}`,
    value: row.id,
  }));
  const savingsProducts = (products || []).filter((row) => row.product_category === "SAVINGS");
  const productOptions = savingsProducts.map((row) => ({ label: row.name_en, value: row.id }));

  const saveAccount = async (event) => {
    event.preventDefault();
    if (!form.memberId || !form.productTypeId) {
      setFormError("Choose a member and a savings product.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await apiPost("accounts", {
        ...form,
        minimumBalance: Number(form.minimumBalance),
        openingDeposit: Number(form.openingDeposit),
        profitRate: Number(form.profitRate) / 100,
        withdrawalLimit: Number(form.withdrawalLimit),
      });
      setOpenOpen(false);
      showToast("Savings account opened", {
        detail: created.account_no,
        variant: "success",
      });
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openMoney = (kind, account) => {
    setAmount("");
    setNarration("");
    setMoney({ kind, account });
  };

  const submitMoney = async (event) => {
    event.preventDefault();
    const value = Number(amount);
    if (!(value > 0)) {
      showToast("Enter an amount greater than zero", { variant: "danger" });
      return;
    }
    setMoneySaving(true);
    try {
      await apiPost(`accounts/${money.account.id}/${money.kind}`, {
        amount: value,
        narration: narration.trim() || undefined,
      });
      showToast(
        money.kind === "deposit" ? "Deposit posted" : "Withdrawal posted",
        { detail: `${money.account.account_no} · ${formatMoney(value)}`, variant: "success" },
      );
      setMoney(null);
      await reload();
    } catch (err) {
      showToast("Transaction failed", { detail: err.message, variant: "danger" });
    } finally {
      setMoneySaving(false);
    }
  };

  const openProfit = (account) => {
    setProfitAccount(account);
    setProfitResult(null);
    setPeriodStart("");
    setPeriodEnd(new Date().toISOString().slice(0, 10));
  };

  const calculateProfit = async () => {
    setProfitSaving(true);
    try {
      const calculation = await apiPost(`accounts/${profitAccount.id}/profit`, {
        ...(periodStart ? { periodStart } : {}),
        ...(periodEnd ? { periodEnd } : {}),
      });
      setProfitResult(calculation);
      showToast("Profit calculated", {
        detail: formatMoney(calculation.calculated_profit),
        variant: "success",
      });
    } catch (err) {
      showToast("Could not calculate profit", { detail: err.message, variant: "danger" });
    } finally {
      setProfitSaving(false);
    }
  };

  const postProfit = async () => {
    setProfitSaving(true);
    try {
      await apiPost(`accounts/${profitAccount.id}/profit/${profitResult.id}/post`, {});
      showToast("Profit posted to the member ledger", { variant: "success" });
      setProfitAccount(null);
      setProfitResult(null);
      await reload();
    } catch (err) {
      showToast("Could not post profit", { detail: err.message, variant: "danger" });
    } finally {
      setProfitSaving(false);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Savings" }]} />

      <PageCard
        title="Savings accounts"
        subtitle="Member deposits, withdrawals and profit calculation"
        actions={
          hasPermission("accounts:create") && (
            <Button
              label="Open savings account"
              icon={<IconPlus size={14} />}
              onClick={() => {
                setForm(emptyAccount);
                setFormError(null);
                setOpenOpen(true);
              }}
            />
          )
        }
      >
        <PageToolbar
          left={<span className="text-muted">{savingsAccounts.length} savings accounts</span>}
          right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />}
        />
        {error ? (
          <EmptyState
            title="Could not load savings accounts"
            description={error}
            action={<Button label="Retry" size="sm" onClick={reload} />}
          />
        ) : (
          <DataTable
            rows={savingsAccounts}
            loading={loading}
            striped
            searchable
            pageSize={15}
            columns={[
              {
                key: "account_no",
                header: "Account",
                sortable: true,
                body: (row) => (
                  <div className="stack stack-sm">
                    <span style={{ fontWeight: "bold" }}>{row.account_no}</span>
                    <span className="text-muted">{row.product_name}</span>
                  </div>
                ),
              },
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
                key: "balance",
                header: "Balance",
                align: "right",
                body: (row) => formatMoney(row.balance),
              },
              {
                key: "opening_date",
                header: "Opened",
                body: (row) => formatDate(row.opening_date),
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
                    {hasPermission("savings:create") && (
                      <>
                        <Button label="Deposit" size="sm" variant="neutral" outlined onClick={() => openMoney("deposit", row)} />
                        <Button label="Withdraw" size="sm" variant="neutral" outlined onClick={() => openMoney("withdraw", row)} />
                      </>
                    )}
                    {hasPermission("savings:update") && (
                      <Button label="Profit" size="sm" variant="neutral" outlined onClick={() => openProfit(row)} />
                    )}
                  </Row>
                ),
              },
            ]}
            emptyTitle="No savings accounts"
            emptyDescription="Open a savings account for an active member."
          />
        )}
      </PageCard>

      <Modal
        open={openOpen}
        onClose={() => setOpenOpen(false)}
        title="Open savings account"
        subtitle="The account number comes from the society sequence"
        size="lg"
      >
        <form onSubmit={saveAccount}>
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
                  label="Product"
                  options={productOptions}
                  value={form.productTypeId}
                  onChange={(value) => setForm({ ...form, productTypeId: value })}
                  required
                />
              </div>
              <div className="col-span-3">
                <InputNumber
                  label="Minimum balance"
                  min={0}
                  value={form.minimumBalance}
                  onChange={(value) => setForm({ ...form, minimumBalance: value })}
                />
              </div>
              <div className="col-span-3">
                <InputNumber
                  label="Opening deposit"
                  min={0}
                  value={form.openingDeposit}
                  onChange={(value) => setForm({ ...form, openingDeposit: value })}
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
                <InputNumber
                  label="Withdrawal limit"
                  min={0}
                  value={form.withdrawalLimit}
                  onChange={(value) => setForm({ ...form, withdrawalLimit: value })}
                />
              </div>
              <div className="col-span-4">
                <InputCalendar
                  label="Opening date"
                  value={form.openingDate}
                  onChange={(value) => setForm({ ...form, openingDate: value })}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setOpenOpen(false)} />}
            right={<Button type="submit" label="Open account" loading={saving} />}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(money)}
        onClose={() => setMoney(null)}
        title={money?.kind === "deposit" ? "Savings deposit" : "Savings withdrawal"}
        subtitle={money ? `${money.account.account_no} · ${money.account.member_name}` : ""}
      >
        <form onSubmit={submitMoney}>
          <ModalBody>
            {money && (
              <DescriptionList
                columns={2}
                items={[
                  { label: "Current balance", value: formatMoney(money.account.balance) },
                  { label: "Product", value: money.account.product_name },
                ]}
              />
            )}
            <div className="stack" style={{ marginTop: "1rem" }}>
              <InputNumber
                label="Amount"
                min={0}
                step={0.01}
                required
                value={amount}
                onChange={setAmount}
              />
              <InputTextArea
                label="Narration"
                rows={2}
                value={narration}
                onChange={setNarration}
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setMoney(null)} />}
            right={<Button type="submit" label="Post transaction" loading={moneySaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(profitAccount)}
        onClose={() => setProfitAccount(null)}
        title="Savings profit"
        subtitle={profitAccount ? `${profitAccount.account_no} · ${profitAccount.member_name}` : ""}
      >
        <ModalBody>
          <div className="stack">
            <div className="grid">
              <div className="col-span-6">
                <InputCalendar
                  label="Period start"
                  hint="Leave empty to use the last calculation date"
                  value={periodStart}
                  onChange={setPeriodStart}
                />
              </div>
              <div className="col-span-6">
                <InputCalendar label="Period end" value={periodEnd} onChange={setPeriodEnd} />
              </div>
            </div>
            {profitResult && (
              <DescriptionList
                columns={2}
                items={[
                  { label: "Eligible balance", value: formatMoney(profitResult.eligible_balance) },
                  { label: "Rate", value: `${(Number(profitResult.applicable_rate) * 100).toFixed(2)}%` },
                  { label: "Calculated profit", value: formatMoney(profitResult.calculated_profit) },
                  { label: "Status", value: titleCase(profitResult.status) },
                ]}
              />
            )}
          </div>
        </ModalBody>
        <ModalFooter
          left={
            <Button
              type="button"
              label="Close"
              variant="neutral"
              outlined
              onClick={() => setProfitAccount(null)}
            />
          }
          right={
            profitResult ? (
              hasPermission("savings:approve") && (
                <Button label="Post profit" loading={profitSaving} onClick={postProfit} />
              )
            ) : (
              <Button label="Calculate" loading={profitSaving} onClick={calculateProfit} />
            )
          }
        />
      </Modal>
    </div>
  );
};

export default SavingsPage;
