import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/components/ConfirmDialog.jsx";
import { useToast } from "@/components/Toast.jsx";
import { useAlert } from "@/hooks/useAlert.jsx";
import { toFormValues, validateField } from "@/lib/useResourcePage.js";
import config from "@/models/members.json";

/** State and actions for the Members page (list, create, edit and delete). */
export function useMember() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Member List",
    subtitle: "Registered member profile and settings with the Branch",
  });


  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError("");
    try {
      const payload = await api.post(`/members/get-all`);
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
    setPgView("form");
    setPgName({
      title: "New Member",
      subtitle: "Create new member profile",
    });
  };

  const handleEdit = (row) => {
    setError("");
    setFormData(row);
    setPgView("form");
    setPgName({
      title: "Edit Member",
      subtitle: "Update the member profile and settings",
    });
  };

  const handleClose = () => {
    setIsBusy(false);
    setError("");
    setFormData(null);
    setPgView("list");
    setPgName({
      title: "Member List",
      subtitle: "Registered member profile and settings with the Branch",
    });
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
        await api.post(`/members/update`, {
          id: formData.id,
          ...payload,
        });
        toast.success("Member updated");
      } else {
        await api.post(`/members/create`, {
          ...payload,
        });
        toast.success("Member created");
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
      title: "Delete member",
      message: `Delete "${row.name_en || row.member_no || "this member"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      await api.post(`/members/delete`, { id: row.id });
      toast.success("Member deleted");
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

/** Loads one member with savings, DPS and journals for the profile and statement. */
export function useMemberProfile(id) {
  const alert = useAlert();
  const [listData, setListData] = useState(null);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  useEffect(() => {
    let cancelled = false;

    setIsBusy(true);
    setError("");

    api
      .post("/members/profile", { id })
      .then((payload) => {
        if (!cancelled) setListData(payload.data);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setIsBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const savings = listData?.savings ?? [];
  const dps = listData?.dps ?? [];
  const fdr = listData?.fdr ?? [];
  const groups = listData?.groups ?? [];
  const journals = listData?.journals ?? [];

  const sum = (rows, key) =>
    rows.reduce((total, row) => total + Number(row[key] || 0), 0);

  return {
    listData,
    isBusy,
    error,
    totals: {
      openingDeposit: sum(savings, "opening_deposit"),
      maturityAmount: sum(dps, "expected_maturity_amount"),
      fdrPrincipal: sum(fdr, "principal_amount"),
      groupDeposits: sum(groups, "total_deposited"),
      journalDebit: sum(journals, "total_debit"),
    },
  };
}
