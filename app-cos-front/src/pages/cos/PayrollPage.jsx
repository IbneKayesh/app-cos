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

const EMPLOYMENT_TYPES = [
  { label: "Permanent", value: "permanent" },
  { label: "Contractual", value: "contractual" },
];

const emptyEmployee = {
  nameEn: "",
  nameBn: "",
  nidNumber: "",
  phone: "",
  email: "",
  departmentId: "",
  designationId: "",
  basicSalary: "",
  employmentType: "permanent",
};
const emptyDivision = { nameEn: "", nameBn: "", description: "" };
const emptyPeriod = {
  periodName: "",
  startDate: new Date().toISOString().slice(0, 10),
  endDate: new Date().toISOString().slice(0, 10),
};

const PayrollPage = () => {
  const { hasPermission } = useApp();
  const { showToast } = useUI();
  const { data: employees, loading: employeesLoading, error: employeesError, reload: reloadEmployees } =
    useApiData("payroll/employees", []);
  const { data: departments, reload: reloadDepartments } = useApiData("payroll/departments", []);
  const { data: designations, reload: reloadDesignations } = useApiData("payroll/designations", []);
  const { data: periods, loading: periodsLoading, error: periodsError, reload: reloadPeriods } =
    useApiData("payroll/periods", []);

  const [modal, setModal] = useState(null);
  const [employee, setEmployee] = useState(emptyEmployee);
  const [division, setDivision] = useState(emptyDivision);
  const [period, setPeriod] = useState(emptyPeriod);
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const canCreate = hasPermission("payroll:create");
  const departmentOptions = (departments || []).map((row) => ({ label: row.name_en, value: row.id }));
  const designationOptions = (designations || []).map((row) => ({ label: row.name_en, value: row.id }));

  const openModal = (kind) => {
    setFormError(null);
    setModal(kind);
    if (kind === "employee") setEmployee(emptyEmployee);
    if (kind === "department" || kind === "designation") setDivision(emptyDivision);
    if (kind === "period") setPeriod(emptyPeriod);
  };

  const saveEmployee = async (event) => {
    event.preventDefault();
    if (!employee.nameEn || !employee.nidNumber || !employee.phone || !employee.departmentId || !employee.designationId) {
      setFormError("Name, NID, phone, department and designation are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await apiPost("payroll/employees", {
        ...employee,
        email: employee.email.trim() || undefined,
        nameBn: employee.nameBn.trim() || undefined,
        basicSalary: Number(employee.basicSalary),
      });
      setModal(null);
      showToast("Employee created", { detail: employee.nameEn, variant: "success" });
      await reloadEmployees();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveDivision = async (event) => {
    event.preventDefault();
    if (!division.nameEn.trim()) {
      setFormError("English name is required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const path = modal === "department" ? "payroll/departments" : "payroll/designations";
      await apiPost(path, {
        ...division,
        nameBn: division.nameBn.trim() || undefined,
        description: division.description.trim() || undefined,
      });
      setModal(null);
      showToast(modal === "department" ? "Department created" : "Designation created", {
        detail: division.nameEn,
        variant: "success",
      });
      if (modal === "department") await reloadDepartments();
      else await reloadDesignations();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const runPayroll = async (event) => {
    event.preventDefault();
    if (!period.periodName.trim()) {
      setFormError("Period name is required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const created = await apiPost("payroll/periods/run", period);
      setModal(null);
      showToast("Payroll processed", { detail: created.period_name, variant: "success" });
      await reloadPeriods();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    {
      id: "employees",
      label: "Employees",
      badge: employees?.length || 0,
      content: (
        <PageCard title="Employee master" subtitle="Active and inactive staff across the society">
          <PageToolbar
            left={<span className="text-muted">{employees?.length || 0} employees</span>}
            right={
              canCreate && (
                <Button label="New employee" icon={<IconPlus size={14} />} onClick={() => openModal("employee")} />
              )
            }
          />
          {employeesError ? (
            <EmptyState title="Could not load employees" description={employeesError} />
          ) : (
            <DataTable
              rows={employees || []}
              loading={employeesLoading}
              striped
              searchable
              pageSize={15}
              columns={[
                {
                  key: "employee_code",
                  header: "Employee",
                  sortable: true,
                  body: (row) => (
                    <div className="stack stack-sm">
                      <span style={{ fontWeight: "bold" }}>{row.employee_code}</span>
                      <span>{row.name_en}</span>
                    </div>
                  ),
                },
                { key: "department_name", header: "Department" },
                { key: "designation_name", header: "Designation" },
                { key: "phone", header: "Phone" },
                { key: "basic_salary", header: "Basic salary", align: "right", body: (row) => formatMoney(row.basic_salary) },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No employees"
              emptyDescription="Add departments and designations, then create the first employee."
            />
          )}
        </PageCard>
      ),
    },
    {
      id: "departments",
      label: "Departments",
      badge: departments?.length || 0,
      content: (
        <PageCard title="Departments" subtitle="Organisational units">
          <PageToolbar
            left={<span className="text-muted">{departments?.length || 0} departments</span>}
            right={
              canCreate && (
                <Button label="New department" icon={<IconPlus size={14} />} onClick={() => openModal("department")} />
              )
            }
          />
          <DataTable
            rows={departments || []}
            striped
            pagination={false}
            columns={[
              { key: "name_en", header: "Department" },
              { key: "name_bn", header: "Bangla" },
              { key: "description", header: "Description", wrap: "clamp" },
              {
                key: "status",
                header: "Status",
                body: (row) => (
                  <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                ),
              },
            ]}
            emptyTitle="No departments"
          />
        </PageCard>
      ),
    },
    {
      id: "designations",
      label: "Designations",
      badge: designations?.length || 0,
      content: (
        <PageCard title="Designations" subtitle="Job titles used by employees">
          <PageToolbar
            left={<span className="text-muted">{designations?.length || 0} designations</span>}
            right={
              canCreate && (
                <Button label="New designation" icon={<IconPlus size={14} />} onClick={() => openModal("designation")} />
              )
            }
          />
          <DataTable
            rows={designations || []}
            striped
            pagination={false}
            columns={[
              { key: "name_en", header: "Designation" },
              { key: "name_bn", header: "Bangla" },
              { key: "description", header: "Description", wrap: "clamp" },
            ]}
            emptyTitle="No designations"
          />
        </PageCard>
      ),
    },
    {
      id: "periods",
      label: "Payroll runs",
      badge: periods?.length || 0,
      content: (
        <PageCard title="Salary periods" subtitle="Processed payroll with generated slips">
          <PageToolbar
            left={<span className="text-muted">{periods?.length || 0} periods</span>}
            right={
              canCreate && <Button label="Run payroll" icon={<IconPlus size={14} />} onClick={() => openModal("period")} />
            }
          />
          {periodsError ? (
            <EmptyState title="Could not load payroll" description={periodsError} />
          ) : (
            <DataTable
              rows={periods || []}
              loading={periodsLoading}
              striped
              pageSize={12}
              columns={[
                { key: "period_name", header: "Period" },
                { key: "start_date", header: "Start", body: (row) => formatDate(row.start_date) },
                { key: "end_date", header: "End", body: (row) => formatDate(row.end_date) },
                { key: "payment_date", header: "Paid", body: (row) => formatDate(row.payment_date) },
                {
                  key: "status",
                  header: "Status",
                  body: (row) => (
                    <Badge value={titleCase(row.status)} variant={statusVariant(row.status)} size="sm" />
                  ),
                },
              ]}
              emptyTitle="No payroll runs"
              emptyDescription="Run payroll to generate salary slips for all active employees."
            />
          )}
        </PageCard>
      ),
    },
  ];

  return (
    <div className="stack">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Employees & Payroll" }]} />
      <PageCard title="Employees & payroll" subtitle="Staff records, departments, designations and salary runs">
        <TabPage tabs={tabs} />
      </PageCard>

      <Modal open={modal === "employee"} onClose={() => setModal(null)} title="New employee" subtitle="Create a staff record and salary basis" size="lg">
        <form onSubmit={saveEmployee}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="grid">
              <div className="col-span-6">
                <InputText label="Name (English)" required value={employee.nameEn} onChange={(value) => setEmployee({ ...employee, nameEn: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="Name (Bangla)" value={employee.nameBn} onChange={(value) => setEmployee({ ...employee, nameBn: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="NID number" required value={employee.nidNumber} onChange={(value) => setEmployee({ ...employee, nidNumber: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="Phone" required value={employee.phone} onChange={(value) => setEmployee({ ...employee, phone: value })} />
              </div>
              <div className="col-span-6">
                <InputText label="Email" type="email" value={employee.email} onChange={(value) => setEmployee({ ...employee, email: value })} />
              </div>
              <div className="col-span-6">
                <InputNumber label="Basic salary" min={0} required value={employee.basicSalary} onChange={(value) => setEmployee({ ...employee, basicSalary: value })} />
              </div>
              <div className="col-span-6">
                <Dropdown label="Department" options={departmentOptions} value={employee.departmentId} onChange={(value) => setEmployee({ ...employee, departmentId: value })} required />
              </div>
              <div className="col-span-6">
                <Dropdown label="Designation" options={designationOptions} value={employee.designationId} onChange={(value) => setEmployee({ ...employee, designationId: value })} required />
              </div>
              <div className="col-span-6">
                <Dropdown label="Employment type" options={EMPLOYMENT_TYPES} value={employee.employmentType} onChange={(value) => setEmployee({ ...employee, employmentType: value })} searchable={false} />
              </div>
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />}
            right={<Button type="submit" label="Create employee" loading={saving} />}
          />
        </form>
      </Modal>

      <Modal open={modal === "department" || modal === "designation"} onClose={() => setModal(null)} title={modal === "department" ? "New department" : "New designation"} size="sm">
        <form onSubmit={saveDivision}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <InputText label="Name (English)" required value={division.nameEn} onChange={(value) => setDivision({ ...division, nameEn: value })} />
              <InputText label="Name (Bangla)" value={division.nameBn} onChange={(value) => setDivision({ ...division, nameBn: value })} />
              <InputTextArea label="Description" rows={2} value={division.description} onChange={(value) => setDivision({ ...division, description: value })} />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />}
            right={<Button type="submit" label="Create" loading={saving} />}
          />
        </form>
      </Modal>

      <Modal open={modal === "period"} onClose={() => setModal(null)} title="Run payroll" subtitle="Creates salary slips for every active employee" size="sm">
        <form onSubmit={runPayroll}>
          <ModalBody>
            {formError && <div className="login-alert login-alert-danger" role="alert">{formError}</div>}
            <div className="stack">
              <InputText label="Period name" required value={period.periodName} onChange={(value) => setPeriod({ ...period, periodName: value })} />
              <InputCalendar label="Start date" value={period.startDate} onChange={(value) => setPeriod({ ...period, startDate: value })} />
              <InputCalendar label="End date" value={period.endDate} onChange={(value) => setPeriod({ ...period, endDate: value })} />
            </div>
          </ModalBody>
          <ModalFooter
            left={<Button type="button" label="Cancel" variant="neutral" outlined onClick={() => setModal(null)} />}
            right={<Button type="submit" label="Run payroll" loading={saving} />}
          />
        </form>
      </Modal>
    </div>
  );
};

export default PayrollPage;
