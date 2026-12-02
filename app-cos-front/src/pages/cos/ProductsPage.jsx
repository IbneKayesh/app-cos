import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import Dropdown from "@/components/Dropdown";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputText from "@/components/InputText";
import InputTextArea from "@/components/InputTextArea";
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import PageToolbar from "@/components/PageToolbar";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiGet, apiPost } from "@/utils/api";
import { statusVariant, titleCase } from "@/lib/format";
import { IconEye, IconPlus } from "@/icons";

const CATEGORIES = [
  { label: "Savings", value: "SAVINGS" },
  { label: "DPS", value: "DPS" },
  { label: "FDR", value: "FDR" },
  { label: "Loan", value: "LOAN" },
];

const METHODS = ["flat", "reducing", "compound", "simple"].map((value) => ({
  label: titleCase(value),
  value,
}));

const FREQUENCIES = ["daily", "weekly", "monthly", "quarterly", "half-yearly", "yearly"].map(
  (value) => ({ label: titleCase(value), value }),
);

const emptyProduct = { code: "", nameEn: "", nameBn: "", productCategory: "SAVINGS", description: "" };
const emptyRule = {
  ruleName: "",
  calculationMethod: "flat",
  rate: "6",
  frequency: "monthly",
  minimumAmount: "0",
  maximumAmount: "0",
  minimumDuration: "1",
  maximumDuration: "120",
  gracePeriodDays: "0",
  effectiveFrom: new Date().toISOString().slice(0, 10),
};

const ProductsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: products, loading, error, reload } = useApiData("products", []);
  const [createOpen, setCreateOpen] = useState(false);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [rulesProduct, setRulesProduct] = useState(null);
  const [rules, setRules] = useState([]);
  const [rulesLoading, setRulesLoading] = useState(false);
  const [ruleForm, setRuleForm] = useState(emptyRule);
  const [ruleSaving, setRuleSaving] = useState(false);

  const canEdit = hasPermission("settings:update");
  const productRows = Array.isArray(products) ? products : [];

  const openCreate = () => {
    setProductForm(emptyProduct);
    setFormError(null);
    setCreateOpen(true);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (!productForm.code.trim() || !productForm.nameEn.trim()) {
      setFormError("Product code and English name are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("products", {
        ...productForm,
        nameBn: productForm.nameBn.trim() || undefined,
        description: productForm.description.trim() || undefined,
      });
      setCreateOpen(false);
      showToast("Product created", { detail: productForm.nameEn, variant: "success" });
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openRules = async (product) => {
    setRulesProduct(product);
    setRules([]);
    setRuleForm(emptyRule);
    setRulesLoading(true);
    try {
      setRules((await apiGet(`products/${product.id}/rules`)) || []);
    } catch (err) {
      showToast("Could not load product rules", { detail: err.message, variant: "danger" });
    } finally {
      setRulesLoading(false);
    }
  };

  const saveRule = async (event) => {
    event.preventDefault();
    if (!rulesProduct) return;
    if (!ruleForm.ruleName.trim()) {
      showToast("Rule name is required", { variant: "danger" });
      return;
    }
    setRuleSaving(true);
    try {
      await apiPost(`products/${rulesProduct.id}/rules`, {
        ...ruleForm,
        rate: Number(ruleForm.rate) / 100,
        minimumAmount: Number(ruleForm.minimumAmount),
        maximumAmount: Number(ruleForm.maximumAmount),
        minimumDuration: Number(ruleForm.minimumDuration),
        maximumDuration: Number(ruleForm.maximumDuration),
        gracePeriodDays: Number(ruleForm.gracePeriodDays),
      });
      showToast("Rule saved", { detail: ruleForm.ruleName, variant: "success" });
      setRuleForm(emptyRule);
      setRules((await apiGet(`products/${rulesProduct.id}/rules`)) || []);
      await reload();
    } catch (err) {
      showToast("Could not save rule", { detail: err.message, variant: "danger" });
    } finally {
      setRuleSaving(false);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Products" }]} />

      <PageCard
        title="Product catalogue"
        subtitle="Savings, DPS, FDR and loan products with versioned rules"
        actions={
          canEdit && <Button label="New product" icon={<IconPlus size={14} />} onClick={openCreate} />
        }
      >
        <PageToolbar
          left={<span className="text-muted">{productRows.length} products</span>}
          right={
            <Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />
          }
        />
        {error ? (
          <EmptyState
            title="Could not load products"
            description={error}
            action={<Button label="Retry" size="sm" onClick={reload} />}
          />
        ) : (
          <DataTable
            rows={productRows}
            loading={loading}
            striped
            searchable
            pageSize={15}
            columns={[
              { key: "code", header: "Code", sortable: true },
              {
                key: "name_en",
                header: "Product",
                body: (row) => (
                  <div className="stack stack-sm">
                    <span>{row.name_en}</span>
                    {row.name_bn && <span className="text-muted">{row.name_bn}</span>}
                  </div>
                ),
              },
              {
                key: "product_category",
                header: "Category",
                body: (row) => <Badge value={titleCase(row.product_category)} size="sm" />,
              },
              { key: "rule_count", header: "Rules", align: "right" },
              {
                key: "is_active",
                header: "Status",
                body: (row) => (
                  <Badge
                    value={row.is_active ? "Active" : "Inactive"}
                    variant={row.is_active ? "success" : "neutral"}
                    size="sm"
                  />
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
                      aria-label={`View rules for ${row.name_en}`}
                      onClick={() => openRules(row)}
                    />
                  </Row>
                ),
              },
            ]}
            emptyTitle="No products"
            emptyDescription="Create the savings, DPS, FDR and loan products the society offers."
          />
        )}
      </PageCard>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New product"
        subtitle="Products drive account opening and rule validation"
        size="lg"
      >
        <form onSubmit={saveProduct}>
          <ModalBody>
            {formError && (
              <div className="login-alert login-alert-danger" role="alert">
                {formError}
              </div>
            )}
            <div className="grid">
              <div className="col-span-4">
                <InputText
                  label="Product code"
                  required
                  value={productForm.code}
                  onChange={(value) => setProductForm({ ...productForm, code: value })}
                />
              </div>
              <div className="col-span-4">
                <Dropdown
                  label="Category"
                  options={CATEGORIES}
                  value={productForm.productCategory}
                  onChange={(value) => setProductForm({ ...productForm, productCategory: value })}
                  searchable={false}
                />
              </div>
              <div className="col-span-4">
                <InputText
                  label="Name (English)"
                  required
                  value={productForm.nameEn}
                  onChange={(value) => setProductForm({ ...productForm, nameEn: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Name (Bangla)"
                  value={productForm.nameBn}
                  onChange={(value) => setProductForm({ ...productForm, nameBn: value })}
                />
              </div>
              <div className="col-span-12">
                <InputTextArea
                  label="Description"
                  rows={2}
                  value={productForm.description}
                  onChange={(value) => setProductForm({ ...productForm, description: value })}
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
              <Button type="submit" label="Create product" loading={saving} variant="primary" />
            }
          />
        </form>
      </Modal>

      <Modal
        open={Boolean(rulesProduct)}
        onClose={() => setRulesProduct(null)}
        title={rulesProduct ? `${rulesProduct.name_en} rules` : "Product rules"}
        subtitle="Effective-dated amounts, rates and durations"
        size="xl"
      >
        <ModalBody>
          <div className="stack">
            <PageCard title="Rule versions" subtitle={`${rules.length} configured`} size="sm">
              <DataTable
                rows={rules}
                loading={rulesLoading}
                dense
                striped
                pagination={false}
                columns={[
                  { key: "rule_name", header: "Rule" },
                  {
                    key: "rate",
                    header: "Rate",
                    align: "right",
                    body: (row) => `${(Number(row.rate) * 100).toFixed(2)}%`,
                  },
                  { key: "calculation_method", header: "Method", body: (row) => titleCase(row.calculation_method) },
                  { key: "frequency", header: "Frequency", body: (row) => titleCase(row.frequency) },
                  {
                    key: "minimum_amount",
                    header: "Min / max",
                    body: (row) => `${Number(row.minimum_amount).toLocaleString()} / ${Number(row.maximum_amount).toLocaleString()}`,
                  },
                  { key: "effective_from", header: "From" },
                  {
                    key: "status",
                    header: "Status",
                    body: (row) => (
                      <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                    ),
                  },
                ]}
                emptyTitle="No rules"
                emptyDescription="Add a rule so accounts can validate amounts, rates and duration."
              />
            </PageCard>

            {canEdit && (
              <PageCard title="Add rule version" size="sm">
                <form onSubmit={saveRule} className="stack">
                  <div className="grid">
                    <div className="col-span-4">
                      <InputText
                        label="Rule name"
                        required
                        value={ruleForm.ruleName}
                        onChange={(value) => setRuleForm({ ...ruleForm, ruleName: value })}
                      />
                    </div>
                    <div className="col-span-4">
                      <Dropdown
                        label="Calculation method"
                        options={METHODS}
                        value={ruleForm.calculationMethod}
                        onChange={(value) => setRuleForm({ ...ruleForm, calculationMethod: value })}
                        searchable={false}
                      />
                    </div>
                    <div className="col-span-4">
                      <Dropdown
                        label="Frequency"
                        options={FREQUENCIES}
                        value={ruleForm.frequency}
                        onChange={(value) => setRuleForm({ ...ruleForm, frequency: value })}
                        searchable={false}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputNumber
                        label="Rate (%)"
                        min={0}
                        step={0.01}
                        value={ruleForm.rate}
                        onChange={(value) => setRuleForm({ ...ruleForm, rate: value })}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputNumber
                        label="Minimum amount"
                        min={0}
                        value={ruleForm.minimumAmount}
                        onChange={(value) => setRuleForm({ ...ruleForm, minimumAmount: value })}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputNumber
                        label="Maximum amount"
                        min={0}
                        value={ruleForm.maximumAmount}
                        onChange={(value) => setRuleForm({ ...ruleForm, maximumAmount: value })}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputNumber
                        label="Grace days"
                        min={0}
                        value={ruleForm.gracePeriodDays}
                        onChange={(value) => setRuleForm({ ...ruleForm, gracePeriodDays: value })}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputNumber
                        label="Minimum duration"
                        min={1}
                        value={ruleForm.minimumDuration}
                        onChange={(value) => setRuleForm({ ...ruleForm, minimumDuration: value })}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputNumber
                        label="Maximum duration"
                        min={1}
                        value={ruleForm.maximumDuration}
                        onChange={(value) => setRuleForm({ ...ruleForm, maximumDuration: value })}
                      />
                    </div>
                    <div className="col-span-3">
                      <InputCalendar
                        label="Effective from"
                        value={ruleForm.effectiveFrom}
                        onChange={(value) => setRuleForm({ ...ruleForm, effectiveFrom: value })}
                      />
                    </div>
                  </div>
                  <Row>
                    <Button type="submit" label="Save rule" size="sm" loading={ruleSaving} />
                  </Row>
                </form>
              </PageCard>
            )}
          </div>
        </ModalBody>
        <ModalFooter
          right={<Button label="Close" variant="neutral" outlined onClick={() => setRulesProduct(null)} />}
        />
      </Modal>
    </div>
  );
};

export default ProductsPage;
