import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/components/ConfirmDialog.jsx";
import { useToast } from "@/components/Toast.jsx";
import { useAlert } from "@/hooks/useAlert.jsx";
import { toFormValues, validateField } from "@/lib/useResourcePage.js";
import config from "@/models/societies.json";

/** State and actions for the Society page (list, create, edit and delete). */
export function useSociety() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/societies/get-all`);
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
    setFormData(toFormValues({}, config.fields, config.defaults));
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    const errors = config.fields
      .map((field) =>
        validateField(field, formData[field.name], Boolean(formData?.id)),
      )
      .filter(Boolean);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = {};
    for (const field of config.fields) {
      const raw = formData[field.name];
      payload[field.name] = raw === undefined || raw === "" ? null : raw;
    }

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/societies/update`, {
          id: formData.id,
          ...payload,
          user_id: "00000000-0000-0000-0000-000000000000",
        });
        toast.success("Society updated");
      } else {
        await api.post(`/societies/create`, {
          ...payload,
          user_id: "00000000-0000-0000-0000-000000000000",
        });
        toast.success("Society created");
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
      title: "Delete society",
      message: `Delete "${row.name_en || "this society"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/societies/delete`, { id: row.id });
      toast.success("Society deleted");
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  return {
    listData,
    formData,
    isBusy,
    error,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
