import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/components/ConfirmDialog.jsx";
import { useToast } from "@/components/Toast.jsx";
import { useAlert } from "@/hooks/useAlert.jsx";
import { toFormValues, validateField } from "@/lib/useResourcePage.js";
import config from "@/models/parties.json";

/** State and actions for the Parties (sub-ledger) page. */
export function useParty() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Party List",
    subtitle: "Registered sub-ledger party profile",
  });

  const [ledgersOptions, setLedgersOptions] = useState([]);
  const [subLedgersOptions, setSubLedgersOptions] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/parties/get-all`);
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
      setLedgersOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetMembers = async (v) => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/members/get-members-group`, {
        group_id: v,
      });
      setSubLedgersOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, config.fields, config.defaults));
    setPgView("form");
    setPgName({
      title: "New Party",
      subtitle: "Create new sub-ledger party profile",
    });
    await handleGetCoa();
  };

  const handleEdit = (row) => {
    toast.error("Can not edit sub-ledger party");
    return;
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Party",
      subtitle: "Update the sub-ledger party profile",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Party List",
      subtitle: "Registered sub-ledger party profile",
    });
  };

  const handleChange = async (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    if (name === "account_id") {
      const current_row = subLedgersOptions.find((f) => f.id === value);
      //console.log("current_row", current_row);
      setFormData((current) => ({
        ...current,
        party_name: current_row.name_en,
        party_address: current_row.member_group,
      }));
    }
    if (name === "source_type") {
      await handleGetMembers(value);
    }
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    // toast.error("Can not submit sub-ledger party");
    // return;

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
        await api.post(`local-api/update`, { id: formData.id, ...payload });
        toast.success("Party updated");
      } else {
        await api.post(`/parties/create`, payload);
        toast.success("Party created");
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
    toast.error("Can not delete sub-ledger party");
    return;
    const confirmed = await confirm({
      title: "Delete party",
      message: `Delete "${row.party_name || "this party"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`-/delete`, { id: row.id });
      toast.success("Party deleted");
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
    ledgersOptions,
    subLedgersOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
