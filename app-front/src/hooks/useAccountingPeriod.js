import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import accountingPeriods from "@/models/accounting-periods.json";

/** State and actions for the Accounting Periods page. */
export function useAccountingPeriod() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Accounting Period List",
    subtitle: "Registered Accounting Period settings",
  });
  const [yearOptions, setYearOptions] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const resp = await api.post(`/accounting-periods/get-all`);
      setListData(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const handleGetFYears = async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/financial-years/get-all`);
      setYearOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, accountingPeriods));
    setPgView("form");
    setPgName({
      title: "New Accounting Period",
      subtitle: "Create new Accounting Period settings",
    });
    await handleGetFYears();
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Accounting Period",
      subtitle: "Update the Accounting Period settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Accounting Period List",
      subtitle: "Registered Accounting Period settings",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };
  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");
    const errors = validateFields(accountingPeriods, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    setIsBusy(true);
    try {
      const isEdit = Boolean(formData.id);
      const payload = {
        ...(isEdit && { id: formData.id }),
        ...toPayload(accountingPeriods, formData),
      };
      const endpoint = isEdit
        ? "/accounting-periods/update"
        : "/accounting-periods/create";
      const resp = await api.post(endpoint, payload);
      toast.success(resp?.meta?.message || "Submitted successfully!");
      handleClose();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async (row) => {
    const confirmed = await confirm({
      title: "Delete accounting period",
      message: `Delete "${row.period_name || "this period"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      const resp = await api.post(`/accounting-periods/delete`, { id: row.id });
      toast.success(resp?.meta?.message || "Accounting period deleted");
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  const handleClosePeriod = async (row) => {
    const confirmed = await confirm({
      title: "Close accounting period",
      message: `Close "${row.period_name || "this period"}"? New postings in this period will be blocked.`,
      confirmLabel: "Close period",
    });
    if (!confirmed) return;
    try {
      const resp = await api.post(`/accounting-periods/close`, { id: row.id });
      toast.success(resp?.meta?.message || "Accounting period closed");
      await getAll();
    } catch (closeError) {
      setError(closeError.message);
      toast.error(closeError.message);
    }
  };

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    yearOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    handleClosePeriod,
  };
}
