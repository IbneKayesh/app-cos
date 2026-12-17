import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import fdrAccounts from "@/models/fdr-accounts.json";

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
  const [cashAccounts, setCashAccounts] = useState([]);
  const [closeTarget, setCloseTarget] = useState(null);
  const [closeValues, setCloseValues] = useState({});
  const [closeSaving, setCloseSaving] = useState(false);
  const [profitTarget, setProfitTarget] = useState(null);
  const [profitValues, setProfitValues] = useState({});
  const [profitSaving, setProfitSaving] = useState(false);

  useEffect(() => {
    api
      .post("/chart-of-accounts/get-all")
      .then((resp) =>
        setCashAccounts(
          resp.data
            .filter((row) => row.account_type === "ASSET" && row.status === "Active")
            .map((row) => ({
              value: row.id,
              label: `${row.account_code} — ${row.name_en ?? ""}`,
            })),
        ),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/fdr-accounts/get-all`);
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

  const handleGetMembers = async () => {
    try {
      const resp = await api.post(`/members/get-all-member-members`);
      setMemberOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const handleGetProducts = async () => {
    try {
      const resp = await api.post(`/products/get-all-products-fdr`);
      setProductOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const handleGetSavingsAccount = async (memberId) => {
    if (!memberId) {
      setSavingOptions([]);
      return;
    }
    try {
      const resp = await api.post(`/savings-accounts/get-savings-account`, {
        member_id: memberId,
      });
      setSavingOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, fdrAccounts));
    setPgView("form");
    setPgName({
      title: "New FD Account",
      subtitle: "Create new FD account profile",
    });
    setSavingOptions([]);
    await handleGetMembers();
    await handleGetProducts();
  };

  const handleEdit = async (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit FD Account",
      subtitle: "Update the FD account and settings",
    });
    await handleGetMembers();
    await handleGetProducts();
    await handleGetSavingsAccount(row.member_id);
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
  };

  const handleChange = async (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));

    if (name === "member_id") {
      setFormData((current) => ({ ...current, member_id: value, savings_id: "" }));
      await handleGetSavingsAccount(value);
    }

    if (name === "product_id") {
      const currentRow = productOptions.find((item) => item.id === value);
      if (currentRow) {
        setFormData((current) => ({
          ...current,
          product_id: value,
          chart_of_accounts_id: currentRow.chart_of_accounts_id,
          chart_of_accounts_name: currentRow.chart_of_accounts_name,
        }));
      }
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
        toast.success("FDR account submitted for approval");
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
      message: `Delete "${row.fdr_account_no || "this FDR account"}"? This cannot be undone.`,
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

  const openClose = (row) => {
    const today = new Date().toISOString().slice(0, 10);
    setCloseTarget(row);
    setCloseValues({
      closing_date: today,
      closure_type: row.maturity_date && today >= row.maturity_date ? "Mature" : "Premature",
      penalty_amount: "",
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

    setCloseSaving(true);
    setError("");
    try {
      await api.post("/fdr-accounts/close", {
        id: closeTarget.id,
        closing_date: closeValues.closing_date,
        closure_type: closeValues.closure_type,
        penalty_amount:
          closeValues.closure_type === "Premature"
            ? Number(closeValues.penalty_amount || 0)
            : 0,
        narration: closeValues.narration || undefined,
      });
      toast.success("FDR closing submitted for approval");
      closeClose();
      await getAll();
    } catch (closeError) {
      setError(closeError.message);
      toast.error(closeError.message);
      setCloseSaving(false);
    }
  };

  const openProfit = (row) => {
    setProfitTarget(row);
    setProfitValues({ date: new Date().toISOString().slice(0, 10), amount: '', narration: '' });
    setError("");
  };

  const closeProfit = () => {
    setProfitTarget(null);
    setProfitValues({});
    setProfitSaving(false);
  };

  const changeProfit = (name, value) =>
    setProfitValues((current) => ({ ...current, [name]: value }));

  const submitProfit = async (event) => {
    event?.preventDefault();
    if (!profitTarget) return;
    if (!profitValues.date) return setError("Select the profit date");
    if (!profitValues.amount || Number(profitValues.amount) <= 0) {
      return setError("Profit amount must be greater than zero");
    }
    setProfitSaving(true);
    setError("");
    try {
      await api.post("/fdr-accounts/profit", {
        id: profitTarget.id,
        date: profitValues.date,
        amount: Number(profitValues.amount),
        narration: profitValues.narration || undefined,
      });
      toast.success("FDR profit credited to linked savings");
      closeProfit();
      await getAll();
    } catch (profitError) {
      setError(profitError.message);
      toast.error(profitError.message);
      setProfitSaving(false);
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
    openClose,
    closeClose,
    changeClose,
    submitClose,
    profitTarget,
    profitValues,
    profitSaving,
    openProfit,
    closeProfit,
    changeProfit,
    submitProfit,
  };
}
