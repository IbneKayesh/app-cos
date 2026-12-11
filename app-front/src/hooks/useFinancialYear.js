import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/financial-years.json';

/** State and actions for the Financial Years page. */
export function useFinancialYear() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
      payload[field.name] = raw === undefined || raw === '' ? null : raw;
    }

    setSaving(true);
    try {
      if (editing.id) {
        await api.post(`${config.endpoint}/update`, { id: editing.id, ...payload });
        toast.success('Financial year updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('Financial year created');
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
      title: 'Delete financial year',
      message: `Delete "${row.year_name || 'this financial year'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('Financial year deleted');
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
