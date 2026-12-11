import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';

const today = () => new Date().toISOString().slice(0, 10);

/** State and actions for the expense entry page. */
export function useExpenseEntry() {
  const toast = useToast();
  const alert = useAlert();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [branches, setBranches] = useState([]);
  const [cashAccounts, setCashAccounts] = useState([]);
  const [open, setOpen] = useState(false);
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
      const payload = await api.post('/journals/list', { limit: 200 });
      setRows(payload.data.filter((entry) => entry.source_type === 'Expense'));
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
      .post('/expense-categories/list', { limit: 200 })
      .then((payload) =>
        setCategories(
          payload.data.map((row) => ({
            value: row.id,
            label: `${row.code} — ${row.name_en}`,
          })),
        ),
      )
      .catch(() => {});

    api
      .post('/branches/list', { limit: 200 })
      .then((payload) =>
        setBranches(payload.data.map((row) => ({ value: row.id, label: row.name_en }))),
      )
      .catch(() => {});

    api
      .post('/chart-of-accounts/list', { limit: 200 })
      .then((payload) =>
        setCashAccounts(
          payload.data
            .filter((row) => row.account_type === 'ASSET')
            .map((row) => ({
              value: row.id,
              label: `${row.account_code} — ${row.name_en ?? ''}`,
            })),
        ),
      )
      .catch(() => {});
  }, []);

  const openEntry = () => {
    setValues({
      expense_category_id: '',
      branch_id: '',
      cash_account_id: '',
      amount: '',
      date: today(),
      narration: '',
    });
    setError('');
    setOpen(true);
  };

  const closeEntry = () => {
    setOpen(false);
    setSaving(false);
  };

  const changeField = (name, value) =>
    setValues((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!values.expense_category_id) return setError('Select an expense category');
    if (!values.branch_id) return setError('Select a branch');
    if (!values.cash_account_id) return setError('Select the cash/bank ledger');
    if (!values.amount || Number(values.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setSaving(true);
    try {
      await api.post('/transactions/expense', {
        expense_category_id: values.expense_category_id,
        branch_id: values.branch_id,
        cash_account_id: values.cash_account_id,
        amount: Number(values.amount),
        date: values.date,
        narration: values.narration || undefined,
      });
      toast.success('Expense posted');
      setSaving(false);
      closeEntry();
      await load();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setSaving(false);
    }
  };

  return {
    rows,
    loading,
    categories,
    branches,
    cashAccounts,
    open,
    values,
    saving,
    openEntry,
    closeEntry,
    changeField,
    handleSubmit,
  };
}
