import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useToast } from "@/components/Toast.jsx";
import { useAlert } from "@/hooks/useAlert.jsx";

const KIND_CONFIG = {
  savings: {
    label: "Savings",
    endpoint: "/savings-accounts",
    sourceType: "Savings",
  },
  dps: { label: "DPS", endpoint: "/dps-accounts", sourceType: "DPS" },
  fdr: { label: "FDR", endpoint: "/fdr-accounts", sourceType: "FDR" },
};

const today = () => new Date().toISOString().slice(0, 10);

export function useSavingsTransactions() {
  const config = KIND_CONFIG["savings"];
  const toast = useToast();
  const alert = useAlert();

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
    try {
      const payload = await api.post(`/journals/get-all-source`, {
        source_type: "Savings",
      });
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

  const handleGetSavingAccounts = async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/savings-accounts/get-all-savings-trn`);
      setParties_a(payload.data);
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
      const payload = await api.post(
        `/employee-accounts/get-all-employee-counter`,
      );
      setParties_b(payload.data);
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
      const payload = await api.post(`/journals/get-all-lines`, {
        journal_entry_id: id,
      });
      setFormDataItems(payload.data);
      console.log("payload.data", payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError("");
    //setFormData(toFormValues({}, config.fields, config.defaults));
    setFormData({});
    setPgView("form");
    setPgName({
      title: "New Saving Transaction",
      subtitle: "Create new saving account transaction",
    });
    await handleGetSavingAccounts();
    await handleGetEmployeeCounter();
  };

  const handleEdit = async (row) => {
    setError("");
    setFormData(row);
    setPgView("view");
    setPgName({
      title: "Edit Saving Transaction",
      subtitle: "Update the saving account transaction",
    });
    console.log(row);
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
      const current_row = parties_a.find((f) => f.id === value);
      //console.log("current_row", current_row);
      setFormData((current) => ({
        ...current,
        account_id_a: current_row.chart_of_accounts_id,
      }));
    }
    if (name === "party_id_b") {
      const current_row = parties_b.find((f) => f.id === value);
      //console.log("current_row", current_row);
      setFormData((current) => ({
        ...current,
        account_id_b: current_row.chart_of_accounts_id,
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

    setIsBusy(true);
    try {
      await api.post(`/savings-transactions/create`, formData);
      toast.success(
        `Savings account ${formData.transaction_type} transaction created`,
      );
      //closeEntry();
      //await getAll();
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
    handleEdit,
    handleChange,
    handleSubmit,
  };
}
