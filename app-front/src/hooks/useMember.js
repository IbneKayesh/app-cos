import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/members.json';

/** State and actions for the Members page (list, create, edit and delete). */
export function useMember() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);

  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.post(`${config.endpoint}/list`, { limit: 200 });
      setRows(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .post('/branches/list', { limit: 200 })
      .then((payload) => {
        setBranchOptions(
          payload.data.map((branch) => ({ value: branch.id, label: branch.name_en })),
        );
      })
      .catch(() => {});
  }, []);

  const openCreate = () => {
    setValues(toFormValues({}, config.fields, config.defaults));
    setError('');
    setEditing({});
  };

  const openEdit = (row) => {
    setValues(toFormValues(row, config.fields, config.defaults));
    setError('');
    setEditing(row);
  };

  const closeModal = () => {
    setEditing(null);
    setSaving(false);
    setError('');
  };

  const changeField = (name, value) =>
    setValues((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    const isEdit = Boolean(editing?.id);
    const errors = config.fields
      .map((field) => validateField(field, values[field.name], isEdit))
      .filter(Boolean);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = {};
    for (const field of config.fields) {
      const raw = values[field.name];
      // Keep the existing password when editing.
      if (field.onlyOnCreate && isEdit && (raw === undefined || raw === '')) continue;
      payload[field.name] = raw === undefined || raw === '' ? null : raw;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await api.post(`${config.endpoint}/update`, { id: editing.id, ...payload });
        toast.success('Member updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('Member created');
      }
      closeModal();
      await load();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    const confirmed = await confirm({
      title: 'Delete member',
      message: `Delete "${row.name_en || row.member_no || 'this member'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('Member deleted');
      await load();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  return {
    rows,
    loading,
    error,
    branchOptions,
    editing,
    values,
    saving,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
  };
}

/** Loads one member with savings, DPS and journals for the profile and statement. */
export function useMemberProfile(id) {
  const alert = useAlert();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    api
      .post('/members/profile', { id })
      .then((payload) => {
        if (!cancelled) setData(payload.data);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const savings = data?.savings ?? [];
  const dps = data?.dps ?? [];
  const fdr = data?.fdr ?? [];
  const groups = data?.groups ?? [];
  const journals = data?.journals ?? [];

  const sum = (rows, key) =>
    rows.reduce((total, row) => total + Number(row[key] || 0), 0);

  return {
    data,
    loading,
    error,
    totals: {
      openingDeposit: sum(savings, 'opening_deposit'),
      maturityAmount: sum(dps, 'expected_maturity_amount'),
      fdrPrincipal: sum(fdr, 'principal_amount'),
      groupDeposits: sum(groups, 'total_deposited'),
      journalDebit: sum(journals, 'total_debit'),
    },
  };
}
