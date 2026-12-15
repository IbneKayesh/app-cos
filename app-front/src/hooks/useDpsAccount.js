import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import dpsAccounts from "@/models/dps-accounts.json";

/** State and actions for the DPS Accounts page. */
export function useDpsAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "DPS Account List",
    subtitle: "Registered dps accounts",
  });

  const [memberOptions, setMemberOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [savingOptions, setSavingOptions] = useState([]);
  const [cashAccounts, setCashAccounts] = useState([]);
  const [closeTarget, setCloseTarget] = useState(null);
  const [closeValues, setCloseValues] = useState({});
  const [closeSaving, setCloseSaving] = useState(false);

  useEffect(() => {
    api
      .post("/chart-of-accounts/get-all", { limit: 200 })
      .then((payload) =>
        setCashAccounts(
          payload.data
            .filter((row) => row.account_type === "ASSET" && row.status === "Active")
            .map((row) => ({
              value: row.id,
              label: `${row.account_code} — ${row.name_en ?? ""}`,
            })),
        ),
      )
      .catch(() => {});
  }, []);

  //schedules

  const [schedules, setSchedules] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const payload = await api.post(`/dps-accounts/get-all`);
      setListData(payload.data);
      //console.log("payload.data",payload.data)
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const handleGetMembers = async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/members/get-all-member-members`);
      setMemberOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetProducts = async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/products/get-all-products-dps`);
      setProductOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetSavingsAccount = async (v) => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/savings-accounts/get-savings-account`, {
        member_id: v,
      });
      setSavingOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, dpsAccounts));
    setPgView("form");
    setPgName({
      title: "New DPS Account",
      subtitle: "Create new dps account profile",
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
      title: "Edit DPS Account",
      subtitle: "Update the dps account and settings",
    });
    setSchedules([]);
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "DPS Account List",
      subtitle: "Registered dps accounts",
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

    const errors = validateFields(dpsAccounts, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(dpsAccounts, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/dps-accounts/update`, {
          id: formData.id,
          ...payload,
        });
        toast.success("DPS account updated");
      } else {
        await api.post(`/dps-accounts/create`, payload);
        toast.success("DPS account submitted for approval");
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
      title: "Delete DPS account",
      message: `Delete "${row.account_no || "this DPS account"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/dps-accounts/delete`, { id: row.id });
      toast.success("DPS account deleted");
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  //dps schedules
  const handleSchedules = async (row) => {
    //console.log(row);
    setFormData(row);
    setPgView("form");
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/dps-accounts/get-schedules`, {
        dps_id: row.id,
      });
      setSchedules(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCollection = async (row) => {
    //console.log(row);

    const confirmed = await confirm({
      title: "DPS Installment",
      message: `Installment "${row.installment_no || "this DPS account"}"? This cannot be undone.`,
      confirmLabel: "Collection",
    });
    if (!confirmed) return;

    setIsBusy(true);
    setError("");
    try {
      await api.post(`/dps-accounts/new-collections`, {
        schedule_id: row.id,
      });
      toast.success("DPS installment collected");
      await handleSchedules(formData);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const openClose = (row) => {
    const today = new Date().toISOString().slice(0, 10);
    setCloseTarget(row);
    setCloseValues({
      closing_date: today,
      closure_type: row.maturity_date && today >= row.maturity_date ? "Mature" : "Premature",
      cash_account_id: "",
      narration: "",
    });
    setError("");
  };

  const closeClose = () => {
    setCloseTarget(null);
    setCloseValues({});
    setCloseSaving(false);
  };

  const changeClose = (name, value) =>
    setCloseValues((current) => ({ ...current, [name]: value }));

  const submitClose = async (event) => {
    event?.preventDefault();
    if (!closeTarget) return;
    if (!closeValues.closing_date) return setError("Select the closing date");
    if (!closeValues.closure_type) return setError("Select mature or pre-mature closing");
    if (!closeValues.cash_account_id) return setError("Select the cash/bank ledger");

    setCloseSaving(true);
    setError("");
    try {
      await api.post("/dps-accounts/close", {
        id: closeTarget.id,
        closing_date: closeValues.closing_date,
        closure_type: closeValues.closure_type,
        cash_account_id: closeValues.cash_account_id,
        narration: closeValues.narration || undefined,
      });
      toast.success("DPS closing submitted for approval");
      closeClose();
      await getAll();
    } catch (closeError) {
      setError(closeError.message);
      toast.error(closeError.message);
      setCloseSaving(false);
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
    cashAccounts,
    closeTarget,
    closeValues,
    closeSaving,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    //schedules
    schedules,
    handleSchedules,
    handleCollection,
    openClose,
    closeClose,
    changeClose,
    submitClose,
  };
}
