import { useMemo, useState } from "react";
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
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPost } from "@/utils/api";
import { formatDate, titleCase } from "@/lib/format";
import { IconPlus } from "@/icons";

const CATEGORY_OPTIONS = ["member", "loan", "employee", "accounting"].map((value) => ({
  label: titleCase(value),
  value,
}));

const emptyDoc = {
  documentCategory: "member",
  referenceId: "",
  documentTitle: "",
  fileName: "",
  mimeType: "",
};
const emptyCategory = { nameEn: "", nameBn: "", description: "" };

const DocumentsPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: documents, loading, error, reload } = useApiData("documents", []);
  const { data: categories, reload: reloadCategories } = useApiData("documents/categories", []);
  const { data: members } = useApiData("members?pageSize=100", []);
  const { data: loans } = useApiData("loans", []);
  const { data: employees } = useApiData("payroll/employees", []);
  const { data: journals } = useApiData("accounting/journals", []);

  const [modal, setModal] = useState(null);
  const [doc, setDoc] = useState(emptyDoc);
  const [category, setCategory] = useState(emptyCategory);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const referenceOptions = useMemo(() => {
    if (doc.documentCategory === "member") {
      return (members || []).map((row) => ({ label: `${row.member_no} · ${row.name_en}`, value: row.id }));
    }
    if (doc.documentCategory === "loan") {
      return (loans || []).map((row) => ({
        label: `${row.account_no} · ${row.member_name}`,
        value: row.id,
      }));
    }
    if (doc.documentCategory === "employee") {
      return (employees || []).map((row) => ({
        label: `${row.employee_code} · ${row.name_en}`,
        value: row.id,
      }));
    }
    return (journals || []).map((row) => ({
      label: `${row.journal_no} · ${formatDate(row.journal_date)}`,
      value: row.id,
    }));
  }, [doc.documentCategory, employees, journals, loans, members]);

  const referenceType = {
    member: "member",
    loan: "loan",
    employee: "employee",
    accounting: "journal",
  }[doc.documentCategory];

  const openDoc = () => {
    setDoc(emptyDoc);
    setFormError(null);
    setModal("document");
  };

  const openCategory = () => {
    setCategory(emptyCategory);
    setFormError(null);
    setModal("category");
  };

  const saveDoc = async (event) => {
    event.preventDefault();
    if (!doc.referenceId || !doc.documentTitle.trim() || !doc.fileName.trim()) {
      setFormError("Reference, title and file name are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("documents", {
        documentCategory: doc.documentCategory,
        referenceType,
        referenceId: doc.referenceId,
        documentTitle: doc.documentTitle,
        fileName: doc.fileName,
        mimeType: doc.mimeType.trim() || undefined,
      });
      showToast("Document registered", { detail: doc.documentTitle, variant: "success" });
      setModal(null);
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (event) => {
    event.preventDefault();
    if (!category.nameEn.trim()) {
      setFormError("Category name is required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("documents/categories", {
        ...category,
        nameBn: category.nameBn.trim() || undefined,
        description: category.description.trim() || undefined,
      });
      showToast("Document category created", { detail: category.nameEn, variant: "success" });
      setModal(null);
      await reloadCategories();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "documents",
      label: "Documents",
      badge: documents?.length || 0,
      content: (
        <PageCard title="Document register" subtitle="Central store linked to members, loans, employees and journals">
          <PageToolbar
            left={<span className="text-muted">{documents?.length || 0} documents</span>}
            right={
              hasPermission("members:create") && (
                <Button label="Register document" icon={<IconPlus size={14} />} onClick={openDoc} />
              )
            }
          />
          {error ? (
            <EmptyState title="Could not load documents" description={error} />
          ) : (
            <DataTable
              rows={documents || []}
              loading={loading}
              striped
              searchable
              pageSize={15}
              columns={[
                {
                  key: "document_title",
                  header: "Document",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span>{row.document_title}</span>
                      <span className="text-muted">{row.file_name}</span>
                    </div>
                  ),
                },
                { key: "document_category", header: "Category", body: (row) => titleCase(row.document_category) },
                {
                  key: "reference",
                  header: "Linked to",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span>{titleCase(row.reference_type)}</span>
                      <span className="text-muted">{row.reference_id}</span>
                    </div>
                  ),
                },
                { key: "mime_type", header: "Type" },
                { key: "uploaded_by_name", header: "Uploaded by" },
                { key: "uploaded_at", header: "Uploaded", body: (row) => formatDate(row.uploaded_at) },
              ]}
              emptyTitle="No documents"
              emptyDescription="Register KYC, loan and employee documents against their source records."
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "categories",
      label: "Categories",
      badge: categories?.length || 0,
      content: (
        <PageCard title="Document categories" subtitle="Configurable bilingual categories">
          <PageToolbar
            right={
              hasPermission("members:create") && (
                <Button label="New category" icon={<IconPlus size={14} />} onClick={openCategory} />
              )
            }
          />
          <DataTable
            rows={categories || []}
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
            emptyTitle="No document categories"
          />
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Documents" }]} />
      <PageCard title="Document management" subtitle="Central register, categories and entity attachments">
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal open={modal === "document"} onClose={() => setModal(null)} title="Register document" subtitle="Metadata is stored; binary upload is handled by storage integration" size="lg">
        <form onSubmit={saveDoc}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="grid">
              <div className="col-span-6">
                <Dropdown
                  label="Category"
                  options={CATEGORY_OPTIONS}
                  value={doc.documentCategory}
                  onChange={(value) => setDoc({ ...doc, documentCategory: value, referenceId: "" })}
                  searchable={false}
                />
              </div>
              <div className="col-span-6">
                <Dropdown
                  label="Linked record"
                  options={referenceOptions}
                  value={doc.referenceId}
                  onChange={(value) => setDoc({ ...doc, referenceId: value })}
                  placeholder={`Search ${doc.documentCategory}`}
                  required
                />
              </div>
              <div className="col-span-8">
                <InputText label="Document title" required value={doc.documentTitle} onChange={(value) => setDoc({ ...doc, documentTitle: value })} />
              </div>
              <div className="col-span-4">
                <InputText label="MIME type" placeholder="application/pdf" value={doc.mimeType} onChange={(value) => setDoc({ ...doc, mimeType: value })} />
              </div>
              <div className="col-span-12">
                <InputText
                  label="File name"
                  required
                  hint="The API records the private storage path for this file name."
                  value={doc.fileName}
                  onChange={(value) => setDoc({ ...doc, fileName: value })}
                />
              </div>
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />} right={<Button type="submit" label="Register" loading={saving} />} />
        </form>
      </Modal>

      <Modal open={modal === "category"} onClose={() => setModal(null)} title="New document category" size="sm">
        <form onSubmit={saveCategory}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <InputText label="Name (English)" required value={category.nameEn} onChange={(value) => setCategory({ ...category, nameEn: value })} />
              <InputText label="Name (Bangla)" value={category.nameBn} onChange={(value) => setCategory({ ...category, nameBn: value })} />
              <InputTextArea label="Description" rows={2} value={category.description} onChange={(value) => setCategory({ ...category, description: value })} />
            </div>
          </ModalBody>
          <ModalFooter left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />} right={<Button type="submit" label="Create category" loading={saving} />} />
        </form>
      </Modal>
    </div>
  );
};

export default DocumentsPage;
