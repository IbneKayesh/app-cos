import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import chartOfAccounts from "@/models/chart-of-accounts.json";

/** State and actions for the Chart of Accounts page. */
export function useChartOfAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Ledger List",
    subtitle: "Registered chart of accounts",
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
      const payload = await api.post(`/chart-of-accounts/get-all`);
      setListData(payload.data);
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
    setFormData(toFormValues({}, chartOfAccounts));
    setPgView("form");
    setPgName({
      title: "New Ledger",
      subtitle: "Create new chart of accounts",
    });
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Ledger",
      subtitle: "Update the chart of accounts",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Ledger List",
      subtitle: "Registered chart of accounts",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    const errors = validateFields(chartOfAccounts, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(chartOfAccounts, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/chart-of-accounts/update`, {
          id: formData.id,
          ...payload,
        });
        toast.success("Account updated");
      } else {
        await api.post(`/chart-of-accounts/create`, payload);
        toast.success("Account created");
      }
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
      title: "Delete account",
      message: `Delete "${row.name_en || row.account_code || "this account"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/chart-of-accounts/delete`, { id: row.id });
      toast.success("Account deleted");
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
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
  };
}
