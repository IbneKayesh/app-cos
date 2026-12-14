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
  const [ledgerOptions, setLedgerOptions] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);

  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post(`/expense-categories/get-all`, { limit: 200 });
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

  useEffect(() => {
    api
      .post('/chart-of-accounts/get-all', { limit: 200 })
      .then((payload) =>
        setLedgerOptions(
          payload.data.map((row) => ({
            value: row.id,
            label: `${row.account_code} — ${row.name_en ?? ''}`,
          })),
        ),
      )
      .catch(() => {});

    api
      .post('/parties/get-all', { limit: 200 })
      .then((payload) =>
        setPartyOptions(
          payload.data.map((row) => ({
            value: row.id,
            label: `${row.party_name}${row.account_name ? ` (${row.account_name})` : ''}`,
          })),
        ),
      )
      .catch(() => {});
  }, []);

  const handleCreate = () => {
    setFormData(toFormValues({}, expenseCategories));
    setError('');
  };

  const handleEdit = (row) => {
    setFormData({ ...toFormValues(row, expenseCategories), id: row.id });
    setError('');
  };

  const handleClose = () => {
    setIsBusy(false);
    setError('');
    setFormData(null);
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
    listData,
    isBusy,
    ledgerOptions,
    partyOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
