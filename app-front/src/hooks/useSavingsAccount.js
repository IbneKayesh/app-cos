import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import savingsAccounts from "@/models/savings-accounts.json";

/** State and actions for the Savings Accounts page. */
export function useSavingsAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Saving Account List",
    subtitle: "Registered saving accounts",
  });

  const [banksOptions, setBanksOptions] = useState([]);
  const [membersOptions, setMembersOptions] = useState([]);
  const [chartsOptions, setChartsOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);

  const [cashAccounts, setCashAccounts] = useState([]);
  const [closeTarget, setCloseTarget] = useState(null);
  const [closeValues, setCloseValues] = useState({});
  const [closeSaving, setCloseSaving] = useState(false);

  // useEffect(() => {
  //   api
  //     .post("/chart-of-accounts/get-all")
  //     .then((resp) =>
  //       setCashAccounts(
  //         resp.data
  //           .filter(
  //             (row) => row.account_type === "ASSET" && row.status === "Active",
  //           )
  //           .map((row) => ({
  //             value: row.id,
  //             label: `${row.account_code} — ${row.name_en ?? ""}`,
  //           })),
  //       ),
  //     )
  //     .catch(() => {});
  // }, []);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const resp = await api.post(`/savings-accounts/get-all`);
      setListData(resp.data);
      //console.log("resp.data",resp.data)
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const handleGetBanks = async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/banks/get-all-banks`);
      setBanksOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetMembers = async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/members/get-all-members`, {
        group_id: "Member",
      });
      setMembersOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetChartAccount = async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/chart-accounts/get-all-chart-accounts`);
      setChartsOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, savingsAccounts));
    setPgView("form");
    setPgName({
      title: "New Saving Account",
      subtitle: "Create new saving account profile",
    });
    await handleGetBanks();
    await handleGetMembers();
    await handleGetChartAccount();
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Saving Account",
      subtitle: "Update the saving account and settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Saving Account List",
      subtitle: "Registered saving accounts",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));

    if (name === "product_id") {
      const current_row = productOptions.find((f) => f.id === value);
      //console.log("current_row", current_row);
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
    const errors = validateFields(savingsAccounts, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    setIsBusy(true);
    try {
      const isEdit = Boolean(formData.id);
      const payload = {
        ...(isEdit && { id: formData.id }),
        ...toPayload(savingsAccounts, formData),
      };
      const endpoint = isEdit
        ? "/savings-accounts/update"
        : "/savings-accounts/create";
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
      title: "Delete savings account",
      message: `Delete "${row.account_no || "this savings account"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      const resp = await api.post(`/savings-accounts/delete`, { id: row.id });
      toast.success(resp.meta.message);
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  const handleCreateLedger = async () => {
    //console.log("formData", formData);
    //return;
    try {
      const payload = {
        id: formData.id,
        chart_of_accounts_id: formData.chart_of_accounts_id,
        party_name: formData.member_name,
        party_address: formData.savings_account_no,
      };
      await api.post(`/parties/create-member-savings`, { ...payload });
      toast.success("Ledger account created");
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
    }
  };

  const openClose = (row) => {
    setCloseTarget(row);
    setCloseValues({
      closing_date: new Date().toISOString().slice(0, 10),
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
    if (!closeValues.cash_account_id)
      return setError("Select the cash/bank ledger");

    setCloseSaving(true);
    setError("");
    try {
      await api.post("/savings-accounts/close", {
        id: closeTarget.id,
        closing_date: closeValues.closing_date,
        cash_account_id: closeValues.cash_account_id,
        narration: closeValues.narration || undefined,
      });
      toast.success("Savings closing submitted for approval");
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
    banksOptions,
    membersOptions,
    chartsOptions,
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
    handleCreateLedger,
    openClose,
    closeClose,
    changeClose,
    submitClose,
  };
}
