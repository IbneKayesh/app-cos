import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/savings-accounts.json';

/** State and actions for the Savings Accounts page. */
export function useSavingsAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
      .post('/member-accounts/list', { limit: 200 })
      .then((payload) => {
        setMemberAccountOptions(
          payload.data.map((account) => ({
            value: account.id,
            label: `${account.account_no} — ${account.member_name ?? ''}`,
          })),
        );
      })
      .catch(() => {});

    api
      .post('/parties/list', { limit: 200 })
      .then((payload) => {
        setPartyOptions(
          payload.data.map((party) => ({
            value: party.id,
            label: `${party.party_name}${party.account_name ? ` (${party.account_name})` : ''}`,
          })),
        );
      })
      .catch(() => {});

    api
      .post('/chart-of-accounts/list', { limit: 200 })
      .then((payload) => {
        setLedgerOptions(
          payload.data.map((account) => ({
            value: account.id,
            label: `${account.account_code} — ${account.name_en ?? ''}`,
          })),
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
        toast.success('Savings account updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('Savings account created');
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
      title: 'Delete savings account',
      message: `Delete "${row.account_no || 'this savings account'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('Savings account deleted');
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
