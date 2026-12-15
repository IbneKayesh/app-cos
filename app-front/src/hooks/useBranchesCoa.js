import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import branchesCoa from "@/models/branches-coa.json";

/** State and actions for the Branch Ledgers page (b_branches_coa). */
export function useBranchesCoa() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Branch Ledger List",
    subtitle: "Map chart of accounts with branch",
  });

  const [ledgerOptions, setLedgerOptions] = useState([]);
  const [branchOptions, setBranchOptions] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const payload = await api.post(`/branch-ledgers/get-all`);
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

  const handleGetCoa = async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(
        `/chart-of-accounts/get-all-chart-of-accounts`,
      );
      setLedgerOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetBranch = async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/branches/get-all`);
      setBranchOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, branchesCoa));
    setPgView("form");
    setPgName({
      title: "New Branch Ledger",
      subtitle: "Create new Map chart of accounts with branch",
    });
    await handleGetCoa();
    await handleGetBranch();
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Branch Ledger",
      subtitle: "Update the Map chart of accounts with branch",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Branch Ledger List",
      subtitle: "Map chart of accounts with branch",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    const errors = validateFields(branchesCoa, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(branchesCoa, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/branch-ledgers/update`, {
          id: formData.id,
          ...payload,
        });
        toast.success("Branch ledger updated");
      } else {
        await api.post(`/branch-ledgers/create`, payload);
        toast.success("Branch ledger created");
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
      title: "Delete branch ledger",
      message: `Remove "${row.account_name || row.account_code || "this ledger"}" from ${row.branch_name || "this branch"}?`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/branch-ledgers/delete`, { id: row.id });
      toast.success("Branch ledger deleted");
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
    ledgerOptions,
    branchOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
