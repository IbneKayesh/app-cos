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
import InputTextArea from "@/components/InputTextArea";
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPost } from "@/utils/api";
import { formatDate, formatMoney, statusVariant, titleCase } from "@/lib/format";
import { IconPlus } from "@/icons";

const emptyEntry = {
  categoryId: "",
  amount: "",
  description: "",
  payeeName: "",
  receivedFrom: "",
  paymentMethodId: "",
  date: new Date().toISOString().slice(0, 10),
};
const emptyCategory = { nameEn: "", nameBn: "", accountId: "", description: "" };

const ExpensesIncomePage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: expenses, loading: expensesLoading, error: expensesError, reload: reloadExpenses } =
    useApiData("payroll/expenses", []);
  const { data: expenseCategories, reload: reloadExpenseCategories } = useApiData(
    "payroll/expense-categories",
    [],
  );
  const { data: income, loading: incomeLoading, error: incomeError, reload: reloadIncome } =
    useApiData("income", []);
  const { data: incomeCategories, reload: reloadIncomeCategories } = useApiData(
    "income/categories",
    [],
  );
  const { data: coa } = useApiData("accounting/coa", []);
  const { data: methods } = useApiData("collections/payment-methods", []);

  const [modal, setModal] = useState(null);
  const [entry, setEntry] = useState(emptyEntry);
  const [category, setCategory] = useState(emptyCategory);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const methodOptions = (methods || []).map((row) => ({ label: row.name, value: row.id }));
  const expenseCategoryOptions = (expenseCategories || []).map((row) => ({ label: row.name_en, value: row.id }));
  const incomeCategoryOptions = (incomeCategories || []).map((row) => ({ label: row.name_en, value: row.id }));
  const expenseAccounts = (coa || [])
    .filter((row) => !row.is_group && row.account_type === "EXPENSE")
    .map((row) => ({ label: `${row.account_code} · ${row.name_en}`, value: row.id }));
  const incomeAccounts = (coa || [])
    .filter((row) => !row.is_group && row.account_type === "INCOME")
    .map((row) => ({ label: `${row.account_code} · ${row.name_en}`, value: row.id }));

  const openEntry = (kind) => {
    setFormError(null);
    setEntry({ ...emptyEntry, kind });
    setModal(kind);
  };

  const openCategory = (kind) => {
    setFormError(null);
    setCategory(emptyCategory);
    setModal(kind);
  };

  const saveEntry = async (event) => {
    event.preventDefault();
    if (!entry.categoryId || !(Number(entry.amount) > 0) || !entry.description.trim()) {
      setFormError("Category, amount and description are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (modal === "expense") {
        if (!entry.payeeName.trim()) {
          setFormError("Payee name is required.");
          return;
        }
        await apiPost("payroll/expenses", {
          categoryId: entry.categoryId,
          payeeName: entry.payeeName,
          description: entry.description,
          amount: Number(entry.amount),
          paymentMethodId: entry.paymentMethodId || undefined,
        });
        showToast("Expense recorded", { detail: formatMoney(entry.amount), variant: "success" });
        await reloadExpenses();
      } else {
        if (!entry.receivedFrom.trim()) {
          setFormError("Received-from is required.");
          return;
        }
        await apiPost("income", {
          categoryId: entry.categoryId,
          receivedFrom: entry.receivedFrom,
          description: entry.description,
          amount: Number(entry.amount),
          paymentMethodId: entry.paymentMethodId || undefined,
          incomeDate: entry.date || undefined,
        });
        showToast("Income recorded", { detail: formatMoney(entry.amount), variant: "success" });
        await reloadIncome();
      }
      setModal(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    if (!category.nameEn.trim() || !category.accountId) {
      setFormError("Name and ledger account are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (modal === "expense-category") {
        await apiPost("payroll/expense-categories", {
          nameEn: category.nameEn,
          accountId: category.accountId,
          description: category.description.trim() || undefined,
        });
        await reloadExpenseCategories();
      } else {
        await apiPost("income/categories", {
          nameEn: category.nameEn,
          nameBn: category.nameBn.trim() || undefined,
          accountId: category.accountId,
          description: category.description.trim() || undefined,
        });
        await reloadIncomeCategories();
      }
      showToast("Category created", { detail: category.nameEn, variant: "success" });
      setModal(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "expenses",
      label: "Expenses",
      badge: expenses?.length || 0,
      content: (
        <PageCard title="Expense register" subtitle="Operating spend with automatic journal entries">
          <PageToolbar
            left={<span className="text-muted">{expenses?.length || 0} expenses</span>}
            right={
              hasPermission("expenses:create") && (
                <Button label="New expense" icon={<IconPlus size={14} />} onClick={() => openEntry("expense")} />
              )
            }
          />
          {expensesError ? (
            <EmptyState title="Could not load expenses" description={expensesError} />
          ) : (
            <DataTable
              rows={expenses || []}
              loading={expensesLoading}
              striped
              searchable
              pageSize={15}
              columns={[
                { key: "expense_no", header: "Voucher", sortable: true },
                { key: "expense_date", header: "Date", body: (row) => formatDate(row.expense_date) },
                { key: "category_name", header: "Category" },
                { key: "payee_name", header: "Payee" },
                { key: "description", header: "Description", wrap: "clamp" },
                { key: "amount", header: "Amount", align: "right", body: (row) => formatMoney(row.amount) },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No expenses"
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "expense-categories",
      label: "Expense categories",
      badge: expenseCategories?.length || 0,
      content: (
        <PageCard title="Expense categories" subtitle="Categories mapped to expense ledgers">
          <PageToolbar
            right={
              hasPermission("expenses:create") && (
                <Button label="New category" icon={<IconPlus size={14} />} onClick={() => openCategory("expense-category")} />
              )
            }
          />
          <DataTable
            rows={expenseCategories || []}
            striped
            pagination={false}
            columns={[
              { key: "name_en", header: "Category" },
              { key: "name_bn", header: "Bangla" },
              { key: "description", header: "Description", wrap: "clamp" },
              {
                key: "is_active",
                header: "Status",
                body: (row) => (
                  <Badge value={row.is_active ? "Active" : "Inactive"} variant={row.is_active ? "success" : "neutral"} size="sm" />
                ),
              },
            ]}
            emptyTitle="No expense categories"
          />
        </PageCard>
      ),
    },
    {
      id: "income",
      label: "Income",
      badge: income?.length || 0,
      content: (
        <PageCard title="Income register" subtitle="Fees, interest and other operating income">
          <PageToolbar
            left={<span className="text-muted">{income?.length || 0} entries</span>}
            right={
              hasPermission("income:create") && (
                <Button label="New income" icon={<IconPlus size={14} />} onClick={() => openEntry("income")} />
              )
            }
          />
          {incomeError ? (
            <EmptyState title="Could not load income" description={incomeError} />
          ) : (
            <DataTable
              rows={income || []}
              loading={incomeLoading}
              striped
              searchable
              pageSize={15}
              columns={[
                { key: "income_no", header: "Reference", sortable: true },
                { key: "income_date", header: "Date", body: (row) => formatDate(row.income_date) },
                { key: "category_name", header: "Category" },
                { key: "received_from", header: "Received from" },
                { key: "description", header: "Description", wrap: "clamp" },
                { key: "amount", header: "Amount", align: "right", body: (row) => formatMoney(row.amount) },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No income entries"
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "income-categories",
      label: "Income categories",
      badge: incomeCategories?.length || 0,
      content: (
        <PageCard title="Income categories" subtitle="Categories mapped to income ledgers">
          <PageToolbar
            right={
              hasPermission("income:create") && (
                <Button label="New category" icon={<IconPlus size={14} />} onClick={() => openCategory("income-category")} />
              )
            }
          />
          <DataTable
            rows={incomeCategories || []}
            striped
            pagination={false}
            columns={[
              { key: "name_en", header: "Category" },
              { key: "name_bn", header: "Bangla" },
              { key: "account_name", header: "Ledger" },
              { key: "description", header: "Description", wrap: "clamp" },
            ]}
            emptyTitle="No income categories"
          />
        </PageCard>
      ),
    },
  ];

  const entryIsIncome = modal === "income";
  const entryCategoryOptions = entryIsIncome ? incomeCategoryOptions : expenseCategoryOptions;

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Expenses & Income" }]} />
      <PageCard title="Expenses & income" subtitle="Operating spend, categories and non-member income">
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal
        open={modal === "expense" || modal === "income"}
        onClose={() => setModal(null)}
        title={entryIsIncome ? "Record income" : "Record expense"}
        subtitle="Posts a balanced journal entry"
        size="lg"
      >
        <form onSubmit={saveEntry}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="grid">
              <div className="col-span-6">
                <Dropdown
                  label="Category"
                  options={entryCategoryOptions}
                  value={entry.categoryId}
                  onChange={(value) => setEntry({ ...entry, categoryId: value })}
                  required
                />
              </div>
              <div className="col-span-3">
                <InputNumber label="Amount" min={0} step={0.01} required value={entry.amount} onChange={(value) => setEntry({ ...entry, amount: value })} />
              </div>
              <div className="col-span-3">
                <InputCalendar label="Date" value={entry.date} onChange={(value) => setEntry({ ...entry, date: value })} />
              </div>
              <div className="col-span-6">
                <InputText
                  label={entryIsIncome ? "Received from" : "Payee"}
                  required
                  value={entryIsIncome ? entry.receivedFrom : entry.payeeName}
                  onChange={(value) =>
                    setEntry(entryIsIncome ? { ...entry, receivedFrom: value } : { ...entry, payeeName: value })
                  }
                />
              </div>
              <div className="col-span-6">
                <Dropdown
                  label="Payment method"
                  options={methodOptions}
                  value={entry.paymentMethodId}
                  onChange={(value) => setEntry({ ...entry, paymentMethodId: value })}
                  clearable
                />
              </div>
              <div className="col-span-12">
                <InputTextArea label="Description" rows={2} required value={entry.description} onChange={(value) => setEntry({ ...entry, description: value })} />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />}
            right={<Button type="submit" label={entryIsIncome ? "Record income" : "Record expense"} loading={saving} />}
          />
        </form>
      </Modal>

      <Modal
        open={modal === "expense-category" || modal === "income-category"}
        onClose={() => setModal(null)}
        title={modal === "expense-category" ? "New expense category" : "New income category"}
        size="sm"
      >
        <form onSubmit={saveCategory}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <InputText label="Name (English)" required value={category.nameEn} onChange={(value) => setCategory({ ...category, nameEn: value })} />
              <InputText label="Name (Bangla)" value={category.nameBn} onChange={(value) => setCategory({ ...category, nameBn: value })} />
              <Dropdown
                label="Ledger account"
                options={modal === "expense-category" ? expenseAccounts : incomeAccounts}
                value={category.accountId}
                onChange={(value) => setCategory({ ...category, accountId: value })}
                required
              />
              <InputTextArea label="Description" rows={2} value={category.description} onChange={(value) => setCategory({ ...category, description: value })} />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />}
            right={<Button type="submit" label="Create category" loading={saving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default ExpensesIncomePage;
