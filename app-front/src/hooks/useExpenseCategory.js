import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import expenseCategories from '@/models/expense-categories.json';

/** State and actions for the Expense Categories page. */
export function useExpenseCategory() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Expense Category List',
    subtitle: 'Registered expense categories',
  });
  const [ledgerOptions, setLedgerOptions] = useState([]);

  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post(`/expense-categories/get-all`);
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

  const handleGetCoa = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/chart-of-accounts/get-all');
      setLedgerOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setFormData(toFormValues({}, expenseCategories));
    setPgView('form');
    setPgName({
      title: 'New Expense Category',
      subtitle: 'Map the category to an expense ledger',
    });
    setError('');
    await handleGetCoa();
  };

  const handleEdit = async (row) => {
    setFormData({ ...toFormValues(row, expenseCategories), id: row.id });
    setPgView('form');
    setPgName({
      title: 'Edit Expense Category',
      subtitle: 'Map the category to an expense ledger',
    });
    setError('');
    await handleGetCoa();
  };

  const handleClose = () => {
    setIsBusy(false);
    setError('');
    setFormData(null);
    setPgView('list');
    setPgName({
      title: 'Expense Category List',
      subtitle: 'Registered expense categories',
    });
  };

  const handleChange = (name, value) =>
    setFormData((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    const errors = validateFields(expenseCategories, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(expenseCategories, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/expense-categories/update`, { id: formData.id, ...payload });
        toast.success('Expense category updated');
      } else {
        await api.post(`/expense-categories/create`, payload);
        toast.success('Expense category created');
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
      title: 'Delete expense category',
      message: `Delete "${row.name_en || 'this category'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`/expense-categories/delete`, { id: row.id });
      toast.success('Expense category deleted');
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
    ledgerOptions,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
