import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import fdrAccounts from "@/models/fdr-accounts.json";

function toOptions(rows, label) {
  return rows.map((row) => ({
    value: row.id,
    label: typeof label === "function" ? label(row) : (row[label] ?? row.id),
  }));
}

/** State and actions for the FDR Accounts page. */
export function useFdrAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "FD Account List",
    subtitle: "Registered FD accounts",
  });

  const [memberOptions, setMemberOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [savingOptions, setSavingOptions] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const payload = await api.post(`/fdr-accounts/get-all`);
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

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, fdrAccounts));
    setPgView("form");
    setPgName({
      title: "New FD Account",
      subtitle: "Create new FD account profile",
    });
    await handleGetMembers();
    await handleGetProducts();
    setSchedules([]);
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit FD Account",
      subtitle: "Update the FD account and settings",
    });
    setSchedules([]);
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "FD Account List",
      subtitle: "Registered FD accounts",
    });
    setSchedules([]);
  };

  const handleChange = async (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    if (name === "member_id") {
      await handleGetSavingsAccount(value);
    }

    if (name === "product_id") {
      const current_row = productOptions.find((f) => f.id === value);
      console.log("current_row", current_row);
      setFormData((current) => ({
        ...current,
        chart_of_accounts_id: current_row.chart_of_accounts_id,
        chart_of_accounts_name: current_row.chart_of_accounts_name,
      }));
    }
  };
  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    const errors = validateFields(fdrAccounts, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(fdrAccounts, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/fdr-accounts/update`, { id: formData.id, ...payload });
        toast.success("FDR account updated");
      } else {
        await api.post(`/fdr-accounts/create`, payload);
        toast.success("FDR account created");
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
      title: "Delete FDR account",
      message: `Delete "${row.fdr_no || "this FDR account"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/fdr-accounts/delete`, { id: row.id });
      toast.success("FDR account deleted");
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
    memberOptions,
    productOptions,
    savingOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
