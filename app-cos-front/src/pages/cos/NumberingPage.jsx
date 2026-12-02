import { useMemo, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import PageToolbar from "@/components/PageToolbar";
import DataTable, { Row } from "@/components/DataTable";
import Button from "@/components/Button";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputText from "@/components/InputText";
import InputNumber from "@/components/InputNumber";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPatch } from "@/utils/api";
import { formatDate, titleCase } from "@/lib/format";

const nextNumberPreview = (row, prefix, current, padding) => {
  const year = /(\d{4})/.exec(row.year_name || "")?.[1];
  const padded = String(Number(current) + 1).padStart(Number(padding), "0");
  return year ? `${prefix}-${year}-${padded}` : `${prefix}-${padded}`;
};

const NumberingPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: sequences, loading, error, reload } = useApiData("numbering", []);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ prefix: "", currentNumber: "0", paddingLength: "6" });
  const [saving, setSaving] = useState(false);

  const rows = useMemo(() => sequences || [], [sequences]);

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      prefix: row.prefix,
      currentNumber: String(row.current_number),
      paddingLength: String(row.padding_length),
    });
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.prefix.trim()) {
      showToast("Prefix is required", { variant: "danger" });
      return;
    }
    setSaving(true);
    try {
      await apiPatch(`numbering/${editing.id}`, {
        prefix: form.prefix.trim(),
        currentNumber: Number(form.currentNumber),
        paddingLength: Number(form.paddingLength),
      });
      showToast("Sequence updated", { detail: editing.document_type, variant: "success" });
      setEditing(null);
      await reload();
    } catch (err) {
      showToast("Could not update sequence", { detail: err.message, variant: "danger" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Numbering" }]} />
      <PageCard
        title="Numbering & sequences"
        subtitle="Atomic, gap-free business numbers per society, branch and financial year"
        actions={<span className="text-muted">{rows.length} sequences</span>}
      >
        <PageToolbar right={<Button label="Refresh" size="sm" variant="neutral" outlined onClick={reload} />} />
        {error ? (
          <EmptyState title="Could not load sequences" description={error} />
        ) : (
          <DataTable
            rows={rows}
            loading={loading}
            striped
            searchable
            pageSize={20}
            columns={[
              { key: "document_type", header: "Document", body: (row) => titleCase(row.document_type) },
              { key: "prefix", header: "Prefix" },
              { key: "current_number", header: "Current", align: "right" },
              {
                key: "next",
                header: "Next number",
                body: (row) => nextNumberPreview(row, row.prefix, row.current_number, row.padding_length),
              },
              { key: "padding_length", header: "Padding", align: "right" },
              { key: "branch_code", header: "Branch", body: (row) => row.branch_code || "All branches" },
              { key: "year_name", header: "Financial year", body: (row) => row.year_name || "Global" },
              { key: "updated_at", header: "Updated", body: (row) => formatDate(row.updated_at) },
              {
                key: "status",
                header: "Status",
                body: () => <Badge value="Active" variant="success" size="sm" />,
              },
              {
                key: "actions",
                header: "",
                align: "right",
                body: (row) =>
                  hasPermission("settings:update") ? (
                    <Row>
                      <Button label="Edit" size="sm" variant="neutral" outlined onClick={() => openEdit(row)} />
                    </Row>
                  ) : null,
              },
            ]}
            emptyTitle="No number sequences"
            emptyDescription="Configure sequences before creating business documents."
          />
        )}
      </PageCard>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit sequence" subtitle={editing ? titleCase(editing.document_type) : ""} size="sm">
        <form onSubmit={save}>
          <ModalBody>
            <div className="stack">
              <InputText label="Prefix" required value={form.prefix} onChange={(value) => setForm({ ...form, prefix: value })} />
              <InputNumber
                label="Current number"
                min={0}
                value={form.currentNumber}
                onChange={(value) => setForm({ ...form, currentNumber: value })}
                hint="Sequences cannot move backwards."
              />
              <InputNumber label="Padding length" min={2} max={12} value={form.paddingLength} onChange={(value) => setForm({ ...form, paddingLength: value })} />
              <p className="text-muted">
                Next: {editing ? nextNumberPreview(editing, form.prefix, form.currentNumber, form.paddingLength) : "—"}
              </p>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setEditing(null)} />}
            right={<Button type="submit" label="Save sequence" loading={saving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default NumberingPage;
