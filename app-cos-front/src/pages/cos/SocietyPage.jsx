import { useCallback, useEffect, useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import PageCard from "@/components/PageCard";
import DescriptionList from "@/components/DescriptionList";
import DataTable, { Row } from "@/components/DataTable";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import Button from "@/components/Button";
import Modal, { ModalBody, ModalFooter } from "@/components/Modal";
import InputText from "@/components/InputText";
import InputTextArea from "@/components/InputTextArea";
import InputNumber from "@/components/InputNumber";
import InputCalendar from "@/components/InputCalendar";
import Dropdown from "@/components/Dropdown";
import { useApp } from "@/context/AppContext";
import { useUI } from "@/context/AppUIContext";
import { apiGet, apiPatch, apiPost, apiPut } from "@/utils/api";
import { formatDate, statusVariant, titleCase } from "@/lib/format";
import { IconPlus } from "@/icons";

const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
  { label: "Closed", value: "closed" },
];

const BRANCH_STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const emptyBranch = () => ({
  branchCode: "",
  nameEn: "",
  nameBn: "",
  managerId: "",
  phone: "",
  email: "",
  addressEn: "",
  addressBn: "",
  openingDate: new Date().toISOString().slice(0, 10),
  status: "active",
});

const emptyYear = () => ({
  yearName: `${new Date().getFullYear()}`,
  startDate: `${new Date().getFullYear()}-07-01`,
  endDate: `${new Date().getFullYear() + 1}-06-30`,
  isCurrent: true,
});

const parseSetting = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const SocietyPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const [society, setSociety] = useState(null);
  const [branches, setBranches] = useState([]);
  const [years, setYears] = useState([]);
  const [settings, setSettings] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);

  const [branchOpen, setBranchOpen] = useState(false);
  const [branchEditingId, setBranchEditingId] = useState(null);
  const [branch, setBranch] = useState(emptyBranch);
  const [branchSaving, setBranchSaving] = useState(false);

  const [settingOpen, setSettingOpen] = useState(false);
  const [setting, setSetting] = useState({ key: "", value: "", description: "" });
  const [settingSaving, setSettingSaving] = useState(false);

  const [yearOpen, setYearOpen] = useState(false);
  const [year, setYear] = useState(emptyYear);
  const [yearSaving, setYearSaving] = useState(false);

  const canUpdate = hasPermission("settings:update");

  const load = useCallback(() => {
    Promise.all([
      apiGet("society"),
      apiGet("society/branches"),
      apiGet("society/financial-years"),
      apiGet("society/settings"),
    ])
      .then(([profileRow, branchRows, yearRows, settingRows]) => {
        setSociety(profileRow);
        setBranches(branchRows || []);
        setYears(yearRows || []);
        setSettings(settingRows || []);
        setError(null);
        // Branch managers are optional: settings-only users may not have payroll access.
        return apiGet("payroll/employees")
          .then((employeeRows) => setEmployees(employeeRows || []))
          .catch(() => setEmployees([]));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const openProfile = () => {
    setProfile({
      nameEn: society?.name_en || "",
      nameBn: society?.name_bn || "",
      email: society?.email || "",
      phone: society?.phone || "",
      addressEn: society?.address_en || "",
      addressBn: society?.address_bn || "",
      financialYearStart: String(society?.financial_year_start || 7),
      status: society?.status || "active",
    });
    setProfileOpen(true);
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileSaving(true);
    try {
      const updated = await apiPatch("society", {
        ...profile,
        financialYearStart: Number(profile.financialYearStart),
        email: profile.email.trim() || undefined,
      });
      setSociety(updated);
      setProfileOpen(false);
      showToast("Society profile updated", { variant: "success" });
      load();
    } catch (err) {
      showToast("Could not update society", { detail: err.message, variant: "danger" });
    } finally {
      setProfileSaving(false);
    }
  };

  const openBranch = (row = null) => {
    setBranchEditingId(row?.id || null);
    setBranch(
      row
        ? {
            branchCode: row.branch_code || "",
            nameEn: row.name_en || "",
            nameBn: row.name_bn || "",
            managerId: row.manager_id || "",
            phone: row.phone || "",
            email: row.email || "",
            addressEn: row.address_en || "",
            addressBn: row.address_bn || "",
            openingDate: row.opening_date || "",
            status: row.status || "active",
          }
        : emptyBranch(),
    );
    setBranchOpen(true);
  };

  const saveBranch = async (event) => {
    event.preventDefault();
    setBranchSaving(true);
    try {
      const payload = {
        ...branch,
        managerId: branch.managerId || null,
        email: branch.email.trim() || undefined,
        openingDate: branch.openingDate || undefined,
      };
      if (branchEditingId) {
        const updated = await apiPatch(`society/branches/${branchEditingId}`, payload);
        setBranches((previous) =>
          previous.map((row) => (row.id === branchEditingId ? { ...row, ...updated } : row)),
        );
        showToast("Branch updated", { variant: "success" });
      } else {
        const created = await apiPost("society/branches", payload);
        setBranches((previous) => [...previous, created]);
        showToast("Branch created", { detail: created.branch_code, variant: "success" });
      }
      setBranchOpen(false);
    } catch (err) {
      showToast("Could not save branch", { detail: err.message, variant: "danger" });
    } finally {
      setBranchSaving(false);
    }
  };

  const openSetting = (row = null) => {
    setSetting(
      row
        ? {
            key: row.setting_key,
            value: JSON.stringify(row.setting_value ?? "", null, 2),
            description: row.description || "",
          }
        : { key: "", value: '""', description: "" },
    );
    setSettingOpen(true);
  };

  const saveSetting = async (event) => {
    event.preventDefault();
    if (!setting.key.trim()) {
      showToast("Setting key is required", { variant: "danger" });
      return;
    }
    setSettingSaving(true);
    try {
      await apiPut(`society/settings/${encodeURIComponent(setting.key.trim())}`, {
        value: parseSetting(setting.value),
        description: setting.description.trim() || undefined,
      });
      setSettingOpen(false);
      showToast("Setting saved", { detail: setting.key, variant: "success" });
      load();
    } catch (err) {
      showToast("Could not save setting", { detail: err.message, variant: "danger" });
    } finally {
      setSettingSaving(false);
    }
  };

  const saveYear = async (event) => {
    event.preventDefault();
    setYearSaving(true);
    try {
      const created = await apiPost("society/financial-years", {
        ...year,
        isCurrent: Boolean(year.isCurrent),
      });
      setYearOpen(false);
      showToast("Financial year created", {
        detail: `${created.year_name} · ${created.periods || 0} periods`,
        variant: "success",
      });
      load();
    } catch (err) {
      showToast("Could not create financial year", { detail: err.message, variant: "danger" });
    } finally {
      setYearSaving(false);
    }
  };

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Society" }]} />

      {error ? (
        <PageCard title="Society">
          <EmptyState
            title="Could not load society"
            description={error}
            action={
              <Button
                label="Retry"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  load();
                }}
              />
            }
          />
        </PageCard>
      ) : (
        <>
          <PageCard
            title={society?.name_en || "Society profile"}
            subtitle={society?.society_code || "Registration and contact details"}
            actions={
              canUpdate && (
                <Button label="Edit profile" size="sm" variant="neutral" outlined onClick={openProfile} />
              )
            }
          >
            <DescriptionList
              columns={3}
              items={[
                { label: "Name (Bangla)", value: society?.name_bn },
                { label: "Registration no", value: society?.registration_no },
                {
                  label: "Registration date",
                  value: formatDate(society?.registration_date),
                },
                { label: "Email", value: society?.email },
                { label: "Phone", value: society?.phone },
                { label: "Country", value: society?.country },
                { label: "Currency", value: society?.currency_code },
                { label: "Timezone", value: society?.timezone },
                {
                  label: "Financial year starts",
                  value: society?.financial_year_start
                    ? `Month ${society.financial_year_start}`
                    : null,
                },
                {
                  label: "Status",
                  value: (
                    <Badge
                      value={titleCase(society?.status)}
                      variant={statusVariant(society?.status)}
                      size="sm"
                    />
                  ),
                },
                { label: "English address", value: society?.address_en },
                { label: "Bangla address", value: society?.address_bn },
              ]}
            />
          </PageCard>

          <PageCard
            title="Branches"
            subtitle={`${branches.length} branches`}
            actions={
              canUpdate && (
                <Button
                  label="New branch"
                  icon={<IconPlus size={14} />}
                  size="sm"
                  onClick={() => openBranch()}
                />
              )
            }
          >
            <DataTable
              rows={branches}
              loading={loading}
              striped
              pagination={false}
              columns={[
                { key: "branch_code", header: "Code" },
                {
                  key: "name_en",
                  header: "Branch",
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span>{row.name_en}</span>
                      {row.name_bn && <span className="text-muted">{row.name_bn}</span>}
                    </div>
                  ),
                },
                { key: "manager_name", header: "Manager" },
                { key: "phone", header: "Phone" },
                { key: "email", header: "Email" },
                {
                  key: "opening_date",
                  header: "Opened",
                  body: (row) => formatDate(row.opening_date),
                },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge
                      value={titleCase(row.status)}
                      variant={statusVariant(row.status)}
                      size="sm"
                    />
                  ),
                },
                {
                  key: "actions",
                  header: "",
                  align: "right",
                  body: (row) =>
                    canUpdate ? (
                      <Row>
                        <Button label="Edit" size="sm" variant="neutral" outlined onClick={() => openBranch(row)} />
                      </Row>
                    ) : null,
                },
              ]}
              emptyTitle="No branches"
            />
          </PageCard>

          <PageCard
            title="Society settings"
            subtitle={`${settings.length} configurable keys`}
            actions={
              canUpdate && (
                <Button
                  label="Add setting"
                  icon={<IconPlus size={14} />}
                  size="sm"
                  onClick={() => openSetting()}
                />
              )
            }
          >
            <DataTable
              rows={settings}
              loading={loading}
              dense
              striped
              pagination={false}
              columns={[
                { key: "setting_key", header: "Key" },
                {
                  key: "setting_value",
                  header: "Value",
                  body: (row) => (
                    <code style={{ whiteSpace: "pre-wrap" }}>
                      {JSON.stringify(row.setting_value)}
                    </code>
                  ),
                },
                { key: "description", header: "Description" },
                {
                  key: "updated_at",
                  header: "Updated",
                  body: (row) => formatDate(row.updated_at),
                },
                {
                  key: "actions",
                  header: "",
                  align: "right",
                  body: (row) =>
                    canUpdate ? (
                      <Row>
                        <Button label="Edit" size="sm" variant="neutral" outlined onClick={() => openSetting(row)} />
                      </Row>
                    ) : null,
                },
              ]}
              emptyTitle="No settings"
              emptyDescription="Add society-level configuration such as receipt footer or default currency."
            />
          </PageCard>

          <PageCard
            title="Financial years"
            subtitle={`${years.length} years`}
            actions={
              canUpdate && (
                <Button
                  label="New financial year"
                  icon={<IconPlus size={14} />}
                  size="sm"
                  onClick={() => {
                    setYear(emptyYear());
                    setYearOpen(true);
                  }}
                />
              )
            }
          >
            <DataTable
              rows={years}
              loading={loading}
              dense
              striped
              pagination={false}
              columns={[
                { key: "year_name", header: "Year" },
                {
                  key: "start_date",
                  header: "Start",
                  body: (row) => formatDate(row.start_date),
                },
                {
                  key: "end_date",
                  header: "End",
                  body: (row) => formatDate(row.end_date),
                },
                {
                  key: "period_count",
                  header: "Periods",
                  align: "right",
                },
                {
                  key: "is_current",
                  header: "Current",
                  body: (row) => (row.is_current ? "Yes" : "No"),
                },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge
                      value={titleCase(row.status)}
                      variant={statusVariant(row.status)}
                      size="sm"
                    />
                  ),
                },
              ]}
              emptyTitle="No financial years"
            />
          </PageCard>
        </>
      )}

      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Edit society profile"
        subtitle={society?.society_code}
        size="lg"
      >
        <form onSubmit={saveProfile}>
          <ModalBody>
            <div className="grid">
              <div className="col-span-6">
                <InputText
                  label="Name (English)"
                  required
                  value={profile?.nameEn || ""}
                  onChange={(value) => setProfile({ ...profile, nameEn: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Name (Bangla)"
                  value={profile?.nameBn || ""}
                  onChange={(value) => setProfile({ ...profile, nameBn: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Official email"
                  type="email"
                  value={profile?.email || ""}
                  onChange={(value) => setProfile({ ...profile, email: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Phone"
                  value={profile?.phone || ""}
                  onChange={(value) => setProfile({ ...profile, phone: value })}
                />
              </div>
              <div className="col-span-4">
                <InputNumber
                  label="Financial year start month"
                  min={1}
                  max={12}
                  step={1}
                  value={profile?.financialYearStart || "7"}
                  onChange={(value) => setProfile({ ...profile, financialYearStart: value })}
                />
              </div>
              <div className="col-span-4">
                <Dropdown
                  label="Lifecycle status"
                  options={STATUS_OPTIONS}
                  value={profile?.status || "active"}
                  onChange={(value) => setProfile({ ...profile, status: value })}
                  searchable={false}
                />
              </div>
              <div className="col-span-12">
                <InputTextArea
                  label="English address"
                  rows={2}
                  value={profile?.addressEn || ""}
                  onChange={(value) => setProfile({ ...profile, addressEn: value })}
                />
              </div>
              <div className="col-span-12">
                <InputTextArea
                  label="Bangla address"
                  rows={2}
                  value={profile?.addressBn || ""}
                  onChange={(value) => setProfile({ ...profile, addressBn: value })}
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
                onClick={() => setProfileOpen(false)}
              />
            }
            right={<Button type="submit" label="Save profile" loading={profileSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={branchOpen}
        onClose={() => setBranchOpen(false)}
        title={branchEditingId ? "Edit branch" : "New branch"}
        subtitle="Branch codes are unique within the society"
        size="lg"
      >
        <form onSubmit={saveBranch}>
          <ModalBody>
            <div className="grid">
              <div className="col-span-4">
                <InputText
                  label="Branch code"
                  required
                  disabled={Boolean(branchEditingId)}
                  value={branch.branchCode}
                  onChange={(value) => setBranch({ ...branch, branchCode: value })}
                />
              </div>
              <div className="col-span-4">
                <InputText
                  label="Name (English)"
                  required
                  value={branch.nameEn}
                  onChange={(value) => setBranch({ ...branch, nameEn: value })}
                />
              </div>
              <div className="col-span-4">
                <InputText
                  label="Name (Bangla)"
                  value={branch.nameBn}
                  onChange={(value) => setBranch({ ...branch, nameBn: value })}
                />
              </div>
              <div className="col-span-6">
                <Dropdown
                  label="Branch manager"
                  options={[
                    { label: "No manager", value: "" },
                    ...employees.map((employee) => ({
                      label: `${employee.employee_code} · ${employee.name_en}`,
                      value: employee.id,
                    })),
                  ]}
                  value={branch.managerId}
                  onChange={(value) => setBranch({ ...branch, managerId: value })}
                  searchable
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Phone"
                  value={branch.phone}
                  onChange={(value) => setBranch({ ...branch, phone: value })}
                />
              </div>
              <div className="col-span-6">
                <InputText
                  label="Email"
                  type="email"
                  value={branch.email}
                  onChange={(value) => setBranch({ ...branch, email: value })}
                />
              </div>
              <div className="col-span-6">
                <InputCalendar
                  label="Opening date"
                  value={branch.openingDate}
                  onChange={(value) => setBranch({ ...branch, openingDate: value })}
                />
              </div>
              <div className="col-span-6">
                <Dropdown
                  label="Status"
                  options={BRANCH_STATUS_OPTIONS}
                  value={branch.status}
                  onChange={(value) => setBranch({ ...branch, status: value })}
                  searchable={false}
                />
              </div>
              <div className="col-span-12">
                <InputTextArea
                  label="English address"
                  rows={2}
                  value={branch.addressEn}
                  onChange={(value) => setBranch({ ...branch, addressEn: value })}
                />
              </div>
              <div className="col-span-12">
                <InputTextArea
                  label="Bangla address"
                  rows={2}
                  value={branch.addressBn}
                  onChange={(value) => setBranch({ ...branch, addressBn: value })}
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
                onClick={() => setBranchOpen(false)}
              />
            }
            right={<Button type="submit" label="Save branch" loading={branchSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={settingOpen}
        onClose={() => setSettingOpen(false)}
        title="Society setting"
        subtitle="Values are stored as JSON"
        size="md"
      >
        <form onSubmit={saveSetting}>
          <ModalBody>
            <div className="stack">
              <InputText
                label="Setting key"
                required
                disabled={Boolean(settings.find((row) => row.setting_key === setting.key))}
                value={setting.key}
                onChange={(value) => setSetting({ ...setting, key: value })}
              />
              <InputTextArea
                label="JSON value"
                rows={5}
                value={setting.value}
                onChange={(value) => setSetting({ ...setting, value })}
              />
              <InputText
                label="Description"
                value={setting.description}
                onChange={(value) => setSetting({ ...setting, description: value })}
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setSettingOpen(false)}
              />
            }
            right={<Button type="submit" label="Save setting" loading={settingSaving} />}
          />
        </form>
      </Modal>

      <Modal
        open={yearOpen}
        onClose={() => setYearOpen(false)}
        title="New financial year"
        subtitle="Monthly accounting periods are created automatically"
        size="sm"
      >
        <form onSubmit={saveYear}>
          <ModalBody>
            <div className="stack">
              <InputText
                label="Year name"
                required
                value={year.yearName}
                onChange={(value) => setYear({ ...year, yearName: value })}
              />
              <InputCalendar
                label="Start date"
                required
                value={year.startDate}
                onChange={(value) => setYear({ ...year, startDate: value })}
              />
              <InputCalendar
                label="End date"
                required
                value={year.endDate}
                onChange={(value) => setYear({ ...year, endDate: value })}
              />
              <Dropdown
                label="Current year"
                options={[
                  { label: "Yes", value: "yes" },
                  { label: "No", value: "no" },
                ]}
                value={year.isCurrent ? "yes" : "no"}
                onChange={(value) => setYear({ ...year, isCurrent: value === "yes" })}
                searchable={false}
              />
            </div>
          </ModalBody>
          <ModalFooter
            left={
              <Button
                type="button"
                label="Cancel"
                variant="neutral"
                outlined
                onClick={() => setYearOpen(false)}
              />
            }
            right={<Button type="submit" label="Create year" loading={yearSaving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default SocietyPage;
