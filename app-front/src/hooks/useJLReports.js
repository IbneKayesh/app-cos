import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import branches from "@/models/branches.json";

/** State and actions for the Branch page (list, create, edit and delete). */
export function useJLReports() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Accounts Reports",
    subtitle: "Registered branch profile and settings",
  });

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  // const getAll = useCallback(async () => {
  //   setIsBusy(true);
  //   setError("");
  //   try {
  //     const payload = await api.post(`/branches/get-all`);
  //     setListData(payload.data);
  //   } catch (loadError) {
  //     setError(loadError.message);
  //   } finally {
  //     setIsBusy(false);
  //   }
  // }, []);

  // useEffect(() => {
  //   getAll();
  // }, [getAll]);

  
  const handleSLBalance = async () => {    
    setPgView("sl-balance");
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/reports/get-sub-ledger-balance`);
      setListData(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };



  const handleCreate = () => {
    setError("");
    setFormData(toFormValues({}, branches));
    setPgView("form");
    setPgName({
      title: "Accounts Reports",
      subtitle: "Create new branch profile",
    });
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Accounts Reports",
      subtitle: "Update the branch profile and settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Accounts Reports",
      subtitle: "Registered branch profile and settings",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    const errors = validateFields(branches, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(branches, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/branches/update`, {
          id: formData.id,
          ...payload,
        });
        toast.success("Branch updated");
      } else {
        await api.post(`/branches/create`, {
          ...payload,
        });
        toast.success("Branch created");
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
      title: "Delete branch",
      message: `Delete "${row.name_en || "this branch"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/branches/delete`, { id: row.id });
      toast.success("Branch deleted");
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
    handleSLBalance
  };
}
