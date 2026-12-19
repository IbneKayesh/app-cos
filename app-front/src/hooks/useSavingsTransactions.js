import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import savingsTransction from "@/models/savings-transction.json";

export function useSavingsTransactions() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Saving Transaction List",
    subtitle: "Transaction on saving accounts",
  });
  const [parties_a, setParties_a] = useState([]);
  const [parties_b, setParties_b] = useState([]);

  const [formDataItems, setFormDataItems] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    setListData([]);
    try {
      const resp = await api.post(`/journals/get-all-source`, {
        source_type: "Savings",
      });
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

  const handleGetSavingAccounts = async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/parties/get-savings-account`);
      setParties_a(resp.data);
      setParties_b(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetEmployeeCounter = async () => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/parties/get-employees`);
      setParties_b(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetJournalLines = async (id) => {
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post(`/journals/get-all-lines`, {
        journal_entry_id: id,
      });
      setFormDataItems(resp.data);
      //console.log("resp.data", resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, savingsTransction));
    setPgView("form");
    setPgName({
      title: "New Saving Transaction",
      subtitle: "Create new saving account transaction",
    });
    await handleGetSavingAccounts();
    //await handleGetEmployeeCounter();
  };

  const handleView = async (row) => {
    setError("");
    setFormData(row);
    setPgView("view");
    setPgName({
      title: "View Saving Transaction",
      subtitle: "View the saving account transaction",
    });
    //console.log(row);
    await handleGetJournalLines(row.id);
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Saving Transaction List",
      subtitle: "Transaction on saving accounts",
    });
  };

  const handleChange = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    if (name === "party_id_a") {
      const current_row = parties_a.find((f) => f.party_ledger_id === value);
      //console.log("current_row", current_row);
      setFormData((current) => ({
        ...current,
        member_id_a: current_row.member_id,
        chart_id_a: current_row.chart_account_id,
        party_id_a: current_row.party_ledger_id,
      }));
    }
    if (name === "party_id_b") {
      const current_row = parties_b.find((f) => f.party_ledger_id === value);
      //console.log("current_row", current_row);
      setFormData((current) => ({
        ...current,
        member_id_b: current_row.member_id,
        chart_id_b: current_row.chart_account_id,
        party_id_b: current_row.party_ledger_id,
      }));
    }
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError("");

    if (!formData.transaction_type) return setError(`Select a type account`);
    if (!formData.party_id_a) return setError(`Select a first account`);
    if (!formData.party_id_b) return setError(`Select a second account`);
    if (!formData.trn_amount || Number(formData.trn_amount) <= 0) {
      return setError("Amount must be greater than zero");
    }
    if (!formData.trn_date) return setError("Select a date");
    if (!formData.trn_narration) return setError("Write narrations");

    const errors = validateFields(savingsTransction, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }
    const payload = toPayload(savingsTransction, formData);
    //console.log("payload", payload);
    //return;
    const confirmed = await confirm({
      title: "Save Transaction",
      message: `Create a new transaction? This cannot be undone.`,
      confirmLabel: "Create",
    });
    if (!confirmed) return;

    setIsBusy(true);
    try {
      await api.post(`/savings-transactions/create`, { ...payload });
      toast.success(
        `Savings account ${formData.transaction_type} transaction created`,
      );
      handleClose();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setIsBusy(false);
    }
  };

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    parties_a,
    parties_b,
    formDataItems,
    handleClose,
    handleCreate,
    handleView,
    handleChange,
    handleSubmit,
  };
}
