import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import societies from "@/models/societies.json";

/** State and actions for the Society page (list, create, edit and delete). */
export function useSociety() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Society List",
    subtitle: "Registered society profile and settings",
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
      const resp = await api.post(`/societies/get-all`);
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
    setFormData(toFormValues({}, societies));
    setPgView("form");
    setPgName({
      title: "New Society",
      subtitle: "Create new society profile",
    });
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Society",
      subtitle: "Update the society profile and settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Society List",
      subtitle: "Registered society profile and settings",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");
    const errors = validateFields(societies, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    setIsBusy(true);
    try {
      const isEdit = Boolean(formData.id);
      const payload = {
        ...(isEdit && { id: formData.id }),
        ...toPayload(societies, formData),
      };
      const endpoint = isEdit ? "/societies/update" : "/societies/create";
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
      title: "Delete society",
      message: `Delete "${row.name_en || "this society"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      const resp = await api.post(`/societies/delete`, { id: row.id });
      toast.success(resp.meta.message);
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
