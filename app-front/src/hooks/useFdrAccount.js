import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/fdr-accounts.json';

function toOptions(rows, label) {
  return rows.map((row) => ({
    value: row.id,
    label: typeof label === 'function' ? label(row) : row[label] ?? row.id,
  }));
}

/** State and actions for the FDR Accounts page. */
export function useFdrAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [memberAccountOptions, setMemberAccountOptions] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);
  const [ledgerOptions, setLedgerOptions] = useState([]);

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
      .then((payload) => setBranchOptions(toOptions(payload.data, 'name_en')))
      .catch(() => {});

    api
      .post('/member-accounts/list', { limit: 200 })
      .then((payload) =>
        setMemberAccountOptions(
          toOptions(payload.data, (row) => `${row.account_no} — ${row.member_name ?? ''}`),
        ),
      )
      .catch(() => {});

    api
      .post('/parties/list', { limit: 200 })
      .then((payload) =>
        setPartyOptions(
          toOptions(
            payload.data,
            (row) =>
              `${row.party_name}${row.account_name ? ` (${row.account_name})` : ''}`,
          ),
        ),
      )
      .catch(() => {});

    api
      .post('/chart-of-accounts/list', { limit: 200 })
      .then((payload) =>
        setLedgerOptions(
          toOptions(payload.data, (row) => `${row.account_code} — ${row.name_en ?? ''}`),
        ),
      )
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

    const errors = config.fields
      .map((field) => validateField(field, values[field.name], Boolean(editing?.id)))
      .filter(Boolean);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = {};
    for (const field of config.fields) {
      const raw = values[field.name];
      if (raw === undefined || raw === '') {
        payload[field.name] = null;
      } else if (field.type === 'number') {
        payload[field.name] = Number(raw);
      } else {
        payload[field.name] = raw;
      }
    }

    setSaving(true);
    try {
      if (editing.id) {
        await api.post(`${config.endpoint}/update`, { id: editing.id, ...payload });
        toast.success('FDR account updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('FDR account created');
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
      title: 'Delete FDR account',
      message: `Delete "${row.fdr_no || 'this FDR account'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('FDR account deleted');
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
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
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
