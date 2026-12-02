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
import InputText from "@/components/InputText";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import useApiData from "@/hooks/cos/useApiData";
import { apiPatch, apiPost } from "@/utils/api";
import { formatDate } from "@/lib/format";
import { IconPlus } from "@/icons";

const emptyUser = {
  name: "",
  email: "",
  phone: "",
  password: "",
  roleId: "",
  branchId: "",
  preferredLanguage: "en",
};

const LANGUAGE_OPTIONS = [
  { label: "English", value: "en" },
  { label: "Bangla", value: "bn" },
];

const UsersPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: users, loading, error, reload } = useApiData("users", []);
  const { data: roles, loading: rolesLoading } = useApiData("users/roles", []);
  const { data: branches } = useApiData("society/branches", []);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyUser);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [working, setWorking] = useState(null);

  const roleOptions = (roles || []).map((row) => ({ label: row.name, value: row.id }));
  const branchOptions = (branches || []).map((row) => ({
    label: `${row.branch_code} · ${row.name_en}`,
    value: row.id,
  }));

  const openCreate = () => {
    setForm(emptyUser);
    setFormError(null);
    setCreateOpen(true);
  };

  const save = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.trim() || form.password.length < 8) {
      setFormError("Name, email and a password of at least 8 characters are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("users", {
        ...form,
        phone: form.phone.trim() || undefined,
        roleId: form.roleId || undefined,
        branchId: form.branchId || undefined,
      });
      showToast("User created", { detail: form.email, variant: "success" });
      setCreateOpen(false);
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    setWorking(row.id);
    try {
      await apiPatch(`users/${row.id}/active`, { isActive: !row.is_active });
      showToast(row.is_active ? "User deactivated" : "User activated", {
        detail: row.name,
        variant: "success",
      });
      await reload();
    } catch (err) {
      showToast("Could not update user", { detail: err.message, variant: "danger" });
    } finally {
      setWorking(null);
    }
  };

  const tabs = [
    {
      id: "users",
      label: "Users",
      badge: users?.length || 0,
      content: (
        <PageCard title="Society users" subtitle="Membership, role and primary branch assignments">
          <PageToolbar
            left={<span className="text-muted">{users?.length || 0} users</span>}
            right={
              hasPermission("users:create") && (
                <Button label="New user" icon={<IconPlus size={14} />} onClick={openCreate} />
              )
            }
          />
          {error ? (
            <EmptyState title="Could not load users" description={error} />
          ) : (
            <DataTable
              rows={users || []}
              loading={loading}
              striped
              searchable
              pageSize={15}
              columns={[
                {
                  key: "name",
                  header: "User",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span style={{ fontWeight: "bold" }}>{row.name}</span>
                      <span className="text-muted">{row.email}</span>
                    </div>
                  ),
                },
                { key: "phone", header: "Phone" },
                {
                  key: "roles",
                  header: "Roles",
                  body: (row) =>
                    (row.roles || []).length
                      ? row.roles.map((role) => role.name).join(", ")
                      : "—",
                },
                { key: "primary_branch", header: "Primary branch" },
                { key: "last_login_at", header: "Last login", body: (row) => formatDate(row.last_login_at) },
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
                    hasPermission("users:update") ? (
                      <Row>
                        <Button
                          label={row.is_active ? "Deactivate" : "Activate"}
                          size="sm"
                          variant={row.is_active ? "danger" : "success"}
                          outlined
                          loading={working === row.id}
                          onClick={() => toggleActive(row)}
                        />
                      </Row>
                    ) : null,
                },
              ]}
              emptyTitle="No users"
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "roles",
      label: "Roles",
      badge: roles?.length || 0,
      content: (
        <PageCard title="Roles & permissions" subtitle="System roles available to this society">
          <DataTable
            rows={roles || []}
            loading={rolesLoading}
            striped
            pagination={false}
            columns={[
              { key: "name", header: "Role" },
              { key: "name_bn", header: "Bangla" },
              { key: "description", header: "Description", wrap: "clamp" },
              {
                key: "is_system_role",
                header: "Kind",
                body: (row) => (
                  <Badge value={row.is_system_role ? "System" : "Custom"} variant={row.is_system_role ? "info" : "neutral"} size="sm" />
                ),
              },
            ]}
            emptyTitle="No roles"
          />
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Users & Roles" }]} />
      <PageCard title="Users, roles & security" subtitle="Accounts, membership, branch scope and role-based access">
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New user" subtitle="Creates the account and adds it to this society" size="lg">
        <form onSubmit={save}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="grid">
              <div className="col-span-6">
                <InputText label="Full name" required value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="Email" type="email" required value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="Phone" value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="Initial password" type="password" required value={form.password} onChange={(value) => setForm({ ...form, password: value })} hint="At least 8 characters." />
              </div>
              <div className="col-span-4">
                <Dropdown label="Role" options={roleOptions} value={form.roleId} onChange={(value) => setForm({ ...form, roleId: value })} clearable />
              </div>
              <div className="col-span-4">
                <Dropdown label="Primary branch" options={branchOptions} value={form.branchId} onChange={(value) => setForm({ ...form, branchId: value })} clearable />
              </div>
              <div className="col-span-4">
                <Dropdown label="Language" options={LANGUAGE_OPTIONS} value={form.preferredLanguage} onChange={(value) => setForm({ ...form, preferredLanguage: value })} searchable={false} />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setCreateOpen(false)} />}
            right={<Button type="submit" label="Create user" loading={saving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;
