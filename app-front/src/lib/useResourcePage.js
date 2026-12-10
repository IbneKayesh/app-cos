import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

const TODAY = '@today';

function resolveDefault(value) {
  return value === TODAY ? new Date().toISOString().slice(0, 10) : value;
}

export function toFormValues(record, fields, defaults) {
  const base = typeof defaults === 'function' ? defaults() : { ...(defaults || {}) };
  const merged = { ...base, ...record };
  const values = {};

  for (const field of fields) {
    const raw = resolveDefault(merged[field.name]);
    if (raw === null || raw === undefined) {
      values[field.name] = '';
    } else if (field.type === 'date') {
      values[field.name] = String(raw).slice(0, 10);
    } else {
      values[field.name] = String(raw);
    }
  }

  return values;
}

/** Applies the field conditions from a page/model config. */
export function validateField(field, raw, isEdit) {
  if (field.onlyOnCreate && isEdit) return null;

  const isEmpty = raw === undefined || raw === null || raw === '';
  if (field.required && isEmpty) return `${field.label} is required`;
  if (isEmpty) return null;

  const text = String(raw);

  if (field.type === 'number') {
    const number = Number(text);
    if (Number.isNaN(number)) return `${field.label} must be a number`;
    if (field.min !== undefined && number < field.min) {
      return `${field.label} must be at least ${field.min}`;
    }
    if (field.max !== undefined && number > field.max) {
      return `${field.label} must be at most ${field.max}`;
    }
  }

  if (field.minLength && text.length < field.minLength) {
    return `${field.label} must be at least ${field.minLength} characters`;
  }
  if (field.maxLength && text.length > field.maxLength) {
    return `${field.label} must be at most ${field.maxLength} characters`;
  }
  if (field.pattern && !new RegExp(field.pattern).test(text)) {
    return field.patternMessage || `${field.label} has an invalid format`;
  }

  return null;
}

/**
 * Loads every row for a resource (up to the API limit) and owns the form /
 * delete state. DataTable handles search, sorting and paging on the rows.
 */
export function useResourcePage(config) {
  const { endpoint, fields = [], title } = config;
  const toast = useToast();
  const singular = config.singular || title.replace(/s$/, '');

  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [options, setOptions] = useState({});

  const [confirming, setConfirming] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.post(`${endpoint}/list`, { limit: 200, ...filters });
      setRows(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [endpoint, filters]);

  useEffect(() => {
    load();
  }, [load]);

  const optionEndpoints = useMemo(
    () => [
      ...new Set(
        fields.filter((field) => field.optionsFrom).map((field) => field.optionsFrom.endpoint),
      ),
    ],
    [fields],
  );

  useEffect(() => {
    if (!optionEndpoints.length) return;
    let cancelled = false;

    Promise.all(
      optionEndpoints.map(async (optionEndpoint) => {
        const payload = await api.post(`${optionEndpoint}/list`, { limit: 200 });
        return [optionEndpoint, payload.data];
      }),
    )
      .then((entries) => {
        if (!cancelled) setOptions(Object.fromEntries(entries));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [optionEndpoints]);

  const optionsFor = (field) => {
    if (field.options) return field.options;
    if (!field.optionsFrom) return [];
    const source = options[field.optionsFrom.endpoint] ?? [];
    const { labelKey, valueKey, label, labelTemplate } = field.optionsFrom;

    return source.map((row) => {
      let text = row[labelKey];
      if (labelTemplate) {
        text = labelTemplate.replace(/\{(\w+)\}/g, (_, key) => row[key] ?? '');
      } else if (typeof label === 'function') {
        text = label(row);
      }

      return { value: row[valueKey ?? 'id'], label: text };
    });
  };

  const openCreate = () => {
    setValues(toFormValues({}, fields, config.defaults));
    setFormError('');
    setEditing({});
  };

  const openEdit = (row) => {
    setValues(toFormValues(row, fields, config.defaults));
    setFormError('');
    setEditing(row);
  };

  const closeModal = () => {
    setEditing(null);
    setSaving(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const errors = fields
      .map((field) => validateField(field, values[field.name], Boolean(editing?.id)))
      .filter(Boolean);
    if (errors.length) {
      setFormError(errors[0]);
      return;
    }

    const payload = {};
    for (const field of fields) {
      const raw = values[field.name];
      // e.g. a password that is not returned by the API: keep the old value on edit
      if (field.onlyOnCreate && editing.id && (raw === undefined || raw === '')) continue;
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
        await api.post(`${endpoint}/update`, { id: editing.id, ...payload });
        toast.success(`${singular} updated`);
      } else {
        await api.post(`${endpoint}/create`, payload);
        toast.success(`${singular} created`);
      }
      closeModal();
      await load();
    } catch (saveError) {
      setFormError(saveError.message);
      toast.error(saveError.message);
      setSaving(false);
    }
  };

  // Opens ConfirmDialog; the actual call happens in confirmDelete.
  const handleDelete = (row) => setConfirming(row);

  const cancelDelete = () => {
    if (deleting) return;
    setConfirming(null);
  };

  const confirmDelete = async () => {
    if (!confirming) return;

    setDeleting(true);
    try {
      await api.post(`${endpoint}/delete`, { id: confirming.id });
      toast.success(`${singular} deleted`);
      setConfirming(null);
      await load();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
      setConfirming(null);
    } finally {
      setDeleting(false);
    }
  };

  const deleteLabel = confirming
    ? confirming.name_en || confirming.account_no || confirming.member_no || 'this record'
    : '';

  return {
    rows,
    filters,
    setFilters,
    loading,
    error,
    editing,
    values,
    setValues,
    formError,
    saving,
    optionsFor,
    confirming,
    deleting,
    deleteLabel,
    confirmDelete,
    cancelDelete,
    openCreate,
    openEdit,
    closeModal,
    handleSubmit,
    handleDelete,
    singular,
    reload: load,
  };
}
