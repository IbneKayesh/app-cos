import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/components/ConfirmDialog.jsx";
import { useToast } from "@/components/Toast.jsx";
import { useAlert } from "@/hooks/useAlert.jsx";
import { toFormValues, validateField } from "@/lib/useResourcePage.js";
import config from "@/models/savings-accounts.json";

/** State and actions for the Savings Accounts page. */
export function useEmployeeAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Employee Account List",
    subtitle: "Registered employee accounts",
  });

  const [memberOptions, setMemberOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [ledgerOptions, setLedgerOptions] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/employee-accounts/get-all`);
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
      const payload = await api.post(`/members/get-all-member-employee`);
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
      const payload = await api.post(`/products/get-all-products-employee-counter`);
      setProductOptions(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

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

  const handleCreate = async () => {
    setError("");
    setFormData(toFormValues({}, config.fields, config.defaults));
    setPgView("form");
    setPgName({
      title: "New Employee Account",
      subtitle: "Create new employee account profile",
    });
    await handleGetMembers();
    await handleGetProducts();
    //await handleGetCoa();
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Employee Account",
      subtitle: "Update the employee account and settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Employee Account List",
      subtitle: "Registered employee accounts",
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
      if (raw === undefined || raw === "") {
        payload[field.name] = null;
      } else if (field.type === "number") {
        payload[field.name] = Number(raw);
      } else {
        payload[field.name] = raw;
      }
    }

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/employee-accounts/update`, {
          id: formData.id,
          ...payload,
        });
        toast.success("Employee account updated");
      } else {
        await api.post(`/employee-accounts/create`, { ...payload });
        toast.success("Employee account created");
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
      title: "Delete employee account",
      message: `Delete "${row.account_no || "this employee account"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/employee-accounts/delete`, { id: row.id });
      toast.success("Employee account deleted");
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

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    memberOptions,
    productOptions,
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    handleCreateLedger,
  };
}
