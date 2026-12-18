import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import financialYears from "@/models/financial-years.json";

/** State and actions for the Financial Years page. */
export function useFinancialYear() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "FY List",
    subtitle: "Registered Financial Year settings",
  });

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const resp = await api.post(`/financial-years/get-all`);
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

  const handleCreate = () => {
    setError("");
    setFormData(toFormValues({}, financialYears));
    setPgView("form");
    setPgName({
      title: "New FY",
      subtitle: "Create new Financial Year settings",
    });
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit FY",
      subtitle: "Update the Financial Year settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "FY List",
      subtitle: "Registered Financial Year settings",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");
    const errors = validateFields(financialYears, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    setIsBusy(true);
    try {
      const isEdit = Boolean(formData.id);
      const payload = {
        ...(isEdit && { id: formData.id }),
        ...toPayload(financialYears, formData),
      };
      const endpoint = isEdit
        ? "/financial-years/update"
        : "/financial-years/create";
      const resp = await api.post(endpoint, payload);
      toast.success(resp?.meta?.message || "Submitted successfully!");
      handleClose();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setIsBusy(false);
    }
  };

  const handleDelete = async (row) => {
    const confirmed = await confirm({
      title: "Delete financial year",
      message: `Delete "${row.year_name || "this financial year"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      const resp = await api.post(`/financial-years/delete`, { id: row.id });
      toast.success(resp?.meta?.message || "Financial year deleted");
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCloseYear = async (row) => {
    const confirmed = await confirm({
      title: "Close financial year",
      message: `Close "${row.year_name || "this financial year"}"? All periods in this year will be closed.`,
      confirmLabel: "Close year",
    });
    if (!confirmed) return;
    try {
      const resp = await api.post(`/financial-years/close`, { id: row.id });
      toast.success(resp?.meta?.message || "Financial year closed");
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
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    handleCloseYear,
  };
}
