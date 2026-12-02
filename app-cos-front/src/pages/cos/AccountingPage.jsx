import { useMemo, useState } from "react";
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

const ACCOUNT_TYPES = ["ASSET", "LIABILITY", "EQUITY", "INCOME", "EXPENSE"].map((value) => ({
  label: titleCase(value),
  value,
}));

const emptyAccount = {
  accountCode: "",
  nameEn: "",
  nameBn: "",
  accountType: "ASSET",
  parentId: "",
  isGroup: false,
};

const emptyLine = () => ({ accountId: "", debit: "", credit: "", description: "" });

const AccountingPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: coa, loading: coaLoading, error: coaError, reload: reloadCoa } = useApiData(
    "accounting/coa",
    [],
  );
  const { data: journals, loading: journalsLoading, error: journalsError, reload: reloadJournals } =
    useApiData("accounting/journals", []);
  const { data: trial, loading: trialLoading, error: trialError, reload: reloadTrial } =
    useApiData("accounting/trial-balance", []);

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountForm, setAccountForm] = useState(emptyAccount);
  const [journalOpen, setJournalOpen] = useState(false);
  const [journalForm, setJournalForm] = useState({
    narration: "",
    journalDate: new Date().toISOString().slice(0, 10),
    lines: [emptyLine(), emptyLine()],
  });
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const canCreate = hasPermission("accounting:create");
  const accounts = Array.isArray(coa) ? coa : [];
  const ledgerOptions = accounts
    .filter((row) => !row.is_group)
    .map((row) => ({ label: `${row.account_code} · ${row.name_en}`, value: row.id }));
  const groupOptions = accounts
    .filter((row) => row.is_group)
    .map((row) => ({ label: `${row.account_code} · ${row.name_en}`, value: row.id }));

  const totals = useMemo(
    () => ({
      debit: journalForm.lines.reduce((sum, line) => sum + Number(line.debit || 0), 0),
      credit: journalForm.lines.reduce((sum, line) => sum + Number(line.credit || 0), 0),
    }),
    [journalForm.lines],
  );

  const saveAccount = async (event) => {
    event.preventDefault();
    if (!accountForm.accountCode.trim() || !accountForm.nameEn.trim()) {
      setFormError("Account code and English name are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("accounting/coa", {
        ...accountForm,
        nameBn: accountForm.nameBn.trim() || undefined,
        parentId: accountForm.parentId || undefined,
      });
      setAccountOpen(false);
      showToast("Ledger account created", { detail: accountForm.accountCode, variant: "success" });
      await reloadCoa();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateLine = (index, field, value) => {
    setJournalForm((previous) => ({
      ...previous,
      lines: previous.lines.map((line, lineIndex) =>
        lineIndex === index ? { ...line, [field]: value } : line,
      ),
    }));
  };

  const saveJournal = async (event) => {
    event.preventDefault();
    if (journalForm.narration.trim().length < 2) {
      setFormError("Narration is required.");
      return;
    }
    if (journalForm.lines.length < 2 || journalForm.lines.some((line) => !line.accountId)) {
      setFormError("Every journal line needs an account, with at least two lines.");
      return;
    }
    if (totals.debit <= 0 || Math.abs(totals.debit - totals.credit) > 0.004) {
      setFormError(`Debit and credit must balance (currently ${totals.debit.toFixed(2)} / ${totals.credit.toFixed(2)}).`);
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("accounting/journals", {
        narration: journalForm.narration.trim(),
        journalDate: journalForm.journalDate,
        lines: journalForm.lines.map((line) => ({
          accountId: line.accountId,
          debit: Number(line.debit || 0),
          credit: Number(line.credit || 0),
          description: line.description.trim() || undefined,
        })),
      });
      setJournalOpen(false);
      setJournalForm({
        narration: "",
        journalDate: new Date().toISOString().slice(0, 10),
        lines: [emptyLine(), emptyLine()],
      });
      showToast("Journal posted", { variant: "success" });
      await Promise.all([reloadJournals(), reloadTrial()]);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "coa",
      label: "Chart of accounts",
      badge: accounts.length,
      content: (
        <PageCard title="Chart of accounts" subtitle="Hierarchical ledger for double-entry books">
          <PageToolbar
            left={<span className="text-muted">{accounts.length} accounts</span>}
            right={
              canCreate && (
                <Button label="New ledger" icon={<IconPlus size={14} />} onClick={() => { setAccountForm(emptyAccount); setFormError(null); setAccountOpen(true); }} />
              )
            }
          />
          {coaError ? (
            <EmptyState title="Could not load chart of accounts" description={coaError} />
          ) : (
            <DataTable
              rows={accounts}
              loading={coaLoading}
              striped
              searchable
              pageSize={20}
              columns={[
                { key: "account_code", header: "Code", sortable: true },
                {
                  key: "name_en",
                  header: "Account",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span>{row.name_en}</span>
                      {row.name_bn && <span className="text-muted">{row.name_bn}</span>}
                    </div>
                  ),
                },
                { key: "account_type", header: "Type", body: (row) => titleCase(row.account_type) },
                { key: "normal_balance", header: "Normal", body: (row) => titleCase(row.normal_balance) },
                {
                  key: "is_group",
                  header: "Kind",
                  body: (row) => (
                    <Badge value={row.is_group ? "Group" : "Ledger"} variant={row.is_group ? "info" : "neutral"} size="sm" />
                  ),
                },
                {
                  key: "is_active",
                  header: "Status",
                  body: (row) => (
                    <Badge value={row.is_active ? "Active" : "Inactive"} variant={row.is_active ? "success" : "neutral"} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No ledger accounts"
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "journals",
      label: "Journals",
      badge: journals?.length || 0,
      content: (
        <PageCard title="Journal register" subtitle="Manual and automatically posted journals">
          <PageToolbar
            left={<span className="text-muted">{journals?.length || 0} journals</span>}
            right={
              canCreate && (
                <Button label="New journal" icon={<IconPlus size={14} />} onClick={() => { setFormError(null); setJournalOpen(true); }} />
              )
            }
          />
          {journalsError ? (
            <EmptyState title="Could not load journals" description={journalsError} />
          ) : (
            <DataTable
              rows={journals || []}
              loading={journalsLoading}
              striped
              searchable
              pageSize={15}
              columns={[
                { key: "journal_no", header: "Journal", sortable: true },
                { key: "journal_date", header: "Date", body: (row) => formatDate(row.journal_date) },
                { key: "journal_type", header: "Type", body: (row) => titleCase(row.journal_type) },
                { key: "narration", header: "Narration", wrap: "clamp" },
                { key: "total_debit", header: "Debit", align: "right", body: (row) => formatMoney(row.total_debit) },
                { key: "total_credit", header: "Credit", align: "right", body: (row) => formatMoney(row.total_credit) },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No journals"
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "trial",
      label: "Trial balance",
      badge: trial?.length || 0,
      content: (
        <PageCard title="Trial balance" subtitle="Posted debit and credit by ledger account">
          <PageToolbar
            left={<span className="text-muted">{trial?.length || 0} ledgers</span>}
            right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reloadTrial} />}
          />
          {trialError ? (
            <EmptyState title="Could not load trial balance" description={trialError} />
          ) : (
            <DataTable
              rows={trial || []}
              loading={trialLoading}
              striped
              searchable
              pageSize={20}
              columns={[
                { key: "account_code", header: "Code" },
                { key: "name_en", header: "Account" },
                { key: "account_type", header: "Type", body: (row) => titleCase(row.account_type) },
                {
                  key: "total_debit",
                  header: "Debit",
                  align: "right",
                  body: (row) => formatMoney(row.total_debit),
                  footer: (rows) => formatMoney(rows.reduce((sum, row) => sum + Number(row.total_debit || 0), 0)),
                },
                {
                  key: "total_credit",
                  header: "Credit",
                  align: "right",
                  body: (row) => formatMoney(row.total_credit),
                  footer: (rows) => formatMoney(rows.reduce((sum, row) => sum + Number(row.total_credit || 0), 0)),
                },
              ]}
              emptyTitle="No posted balances"
            />
          )}
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Accounting" }]} />
      <PageCard title="Accounting & treasury" subtitle="Chart of accounts, journals, trial balance and automatic posting">
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal open={accountOpen} onClose={() => setAccountOpen(false)} title="New ledger account" subtitle="Ledger codes are unique per society" size="lg">
        <form onSubmit={saveAccount}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="grid">
              <div className="col-span-4">
                <InputText label="Account code" required value={accountForm.accountCode} onChange={(value) => setAccountForm({ ...accountForm, accountCode: value })} />
              </div>
              <div className="col-span-4">
                <InputText label="Name (English)" required value={accountForm.nameEn} onChange={(value) => setAccountForm({ ...accountForm, nameEn: value })} />
              </div>
              <div className="col-span-4">
                <InputText label="Name (Bangla)" value={accountForm.nameBn} onChange={(value) => setAccountForm({ ...accountForm, nameBn: value })} />
              </div>
              <div className="col-span-4">
                <Dropdown label="Account type" options={ACCOUNT_TYPES} value={accountForm.accountType} onChange={(value) => setAccountForm({ ...accountForm, accountType: value })} searchable={false} />
              </div>
              <div className="col-span-4">
                <Dropdown label="Parent group" options={groupOptions} value={accountForm.parentId} onChange={(value) => setAccountForm({ ...accountForm, parentId: value })} clearable />
              </div>
              <div className="col-span-4">
                <InputSwitch label="Group account" checked={accountForm.isGroup} onChange={(checked) => setAccountForm({ ...accountForm, isGroup: checked })} />
              </div>
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setAccountOpen(false)} />} right={<Button type="submit" label="Create ledger" loading={saving} />} />
        </form>
      </Modal>

      <Modal open={journalOpen} onClose={() => setJournalOpen(false)} title="New journal" subtitle="Balanced double-entry voucher" size="xl">
        <form onSubmit={saveJournal}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <div className="grid">
                <div className="col-span-6">
                  <InputCalendar label="Journal date" value={journalForm.journalDate} onChange={(value) => setJournalForm({ ...journalForm, journalDate: value })} />
                </div>
                <div className="col-span-6">
                  <InputText label="Narration" required value={journalForm.narration} onChange={(value) => setJournalForm({ ...journalForm, narration: value })} />
                </div>
              </div>

              {journalForm.lines.map((line, index) => (
                <div className="grid" key={`line-${index}`}>
                  <div className="col-span-4">
                    <Dropdown
                      label={`Account ${index + 1}`}
                      options={ledgerOptions}
                      value={line.accountId}
                      onChange={(value) => updateLine(index, "accountId", value)}
                    />
                  </div>
                  <div className="col-span-2">
                    <InputNumber label="Debit" min={0} step={0.01} value={line.debit} onChange={(value) => updateLine(index, "debit", value)} />
                  </div>
                  <div className="col-span-2">
                    <InputNumber label="Credit" min={0} step={0.01} value={line.credit} onChange={(value) => updateLine(index, "credit", value)} />
                  </div>
                  <div className="col-span-3">
                    <InputText label="Description" value={line.description} onChange={(value) => updateLine(index, "description", value)} />
                  </div>
                  <div className="col-span-1">
                    <Button
                      label="Remove"
                      size="sm"
                      variant="danger"
                      text
                      disabled={journalForm.lines.length <= 2}
                      onClick={() => setJournalForm({ ...journalForm, lines: journalForm.lines.filter((_, lineIndex) => lineIndex !== index) })}
                    />
                  </div>
                </div>
              ))}

              <Row>
                <Button label="Add line" size="sm" variant="neutral" outlined onClick={() => setJournalForm({ ...journalForm, lines: [...journalForm.lines, emptyLine()] })} />
                <span className="text-muted">
                  Debit {formatMoney(totals.debit)} · Credit {formatMoney(totals.credit)} · Difference {formatMoney(totals.debit - totals.credit)}
                </span>
              </Row>
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setJournalOpen(false)} />} right={<Button type="submit" label="Post journal" loading={saving} />} />
        </form>
      </Modal>
    </div>
  );
};

export default AccountingPage;
