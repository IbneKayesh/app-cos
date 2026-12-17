import { useCallback, useEffect, useState } from "react";
import { api } from "@/api/client.js";
import { useConfirm } from "@/context/ConfirmDialog.jsx";
import { useToast } from "@/context/Toast.jsx";
import { useAlert } from "@/context/AlertContext.jsx";
import { toFormValues, validateFields, toPayload } from "@/models/validate.js";
import members from "@/models/members.json";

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
    setListData([]);
    try {
      const resp = await api.post(`/members/get-all`);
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
    setFormData(toFormValues({}, members));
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
    const errors = validateFields(members, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }
    setIsBusy(true);
    try {
      const isEdit = Boolean(formData.id);
      const payload = {
        ...(isEdit && { id: formData.id }),
        ...toPayload(members, formData),
      };
      const endpoint = isEdit ? "/members/update" : "/members/create";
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
      title: "Delete member",
      message: `Delete "${row.name_en || row.member_no || "this member"}"? This cannot be undone.`,
      confirmLabel: "Delete",
    });
    if (!confirmed) return;

    try {
      const resp = await api.post(`/members/delete`, { id: row.id });
      toast.success(resp.meta.message);
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  //member profile
  const [listDataProfile, setListDataProfile] = useState(EMPTY_PROFILE);
  const savings = listDataProfile?.savings ?? [];
  const dps = listDataProfile?.dps ?? [];
  const fdr = listDataProfile?.fdr ?? [];
  const loans = listDataProfile?.loans ?? [];
  const groups = listDataProfile?.groups ?? [];
  const journals = listDataProfile?.journals ?? [];

  const handleProfile = async (row) => {
    setError("");
    setListDataProfile(EMPTY_PROFILE);
    setFormData(row);
    setPgView("profile");
    setPgName({
      title: "View Member Profile",
      subtitle: "View the member profile and settings",
    });

    setIsBusy(true);
    try {
      const resp = await api.post("/members/profile", { id: row.id });
      setListDataProfile(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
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
    handleClose,
    handleCreate,
    handleEdit,
    handleChange,
    handleSubmit,
    handleDelete,
    //profile
    listDataProfile,
    totals: {
      openingDeposit: sumBy(savings, "opening_deposit"),
      maturityAmount: sumBy(dps, "expected_maturity_amount"),
      fdrPrincipal: sumBy(fdr, "principal_amount"),
      loanOutstanding: sumBy(loans, "outstanding_principal"),
      groupDeposits: sumBy(groups, "total_deposited"),
      journalDebit: sumBy(journals, "total_debit"),
    },
    handleProfile,
  };
}

const EMPTY_PROFILE = {
  savings: [],
  dps: [],
  fdr: [],
  loans: [],
  groups: [],
  journals: [],
};

function sumBy(rows, key) {
  return rows.reduce((total, row) => total + Number(row[key] || 0), 0);
}

/** Loads one member profile for the printable statement page. */
export function useMemberProfile(id) {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();
  const [listData, setListData] = useState(null);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(true);
  const [error, setError] = useState("");
  const [pgView, setPgView] = useState("list");
  const [pgName, setPgName] = useState({
    title: "Member Profile",
    subtitle: "Member details and accounts",
  });

  const getAll = useCallback(async () => {
    if (!id) {
      setIsBusy(false);
      return;
    }
    setIsBusy(true);
    setError("");
    try {
      const resp = await api.post("/members/profile", { id });
      setListData(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, [id]);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const savings = listData?.savings ?? [];
  const dps = listData?.dps ?? [];
  const fdr = listData?.fdr ?? [];
  const loans = listData?.loans ?? [];
  const groups = listData?.groups ?? [];
  const journals = listData?.journals ?? [];

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    totals: {
      openingDeposit: sumBy(savings, "opening_deposit"),
      maturityAmount: sumBy(dps, "expected_maturity_amount"),
      fdrPrincipal: sumBy(fdr, "principal_amount"),
      loanOutstanding: sumBy(loans, "outstanding_principal"),
      groupDeposits: sumBy(groups, "total_deposited"),
      journalDebit: sumBy(journals, "total_debit"),
    },
  };
}
