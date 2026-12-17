import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

const today = () => new Date().toISOString().slice(0, 10);

/** State and actions for the expense entry page. */
export function useExpenseEntry() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [branches, setBranches] = useState([]);
  const [cashAccounts, setCashAccounts] = useState([]);
  const [formData, setFormData] = useState(null);
  const [formDataItems, setFormDataItems] = useState([]);
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Expenses',
    subtitle: 'Expense vouchers posted to the ledger',
  });

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/journals/get-all-source', {
        source_type: 'Expense',
      });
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

  const handleGetCategories = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/expense-categories/get-all');
      setCategories(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetBranches = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/branches/get-all');
      setBranches(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetCashAccounts = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/chart-of-accounts/get-all');
      setCashAccounts(resp.data.filter((row) => row.account_type === 'ASSET'));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetJournalLines = async (id) => {
    setError('');
    try {
      const resp = await api.post('/journals/get-all-lines', {
        journal_entry_id: id,
      });
      setFormDataItems(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const handleCreate = async () => {
    setError('');
    setFormData({
      expense_category_id: '',
      branch_id: '',
      cash_account_id: '',
      amount: '',
      date: today(),
      narration: '',
    });
    setPgView('form');
    setPgName({ title: 'New Expense Entry', subtitle: 'Post an expense to its ledger and sub-ledger party' });
    await handleGetCategories();
    await handleGetBranches();
    await handleGetCashAccounts();
  };

  const handleView = async (row) => {
    setError('');
    setFormData(row);
    setPgView('view');
    setPgName({ title: 'View Expense Entry', subtitle: 'View the expense voucher' });
    await handleGetJournalLines(row.id);
  };

  const handleClose = () => {
    setIsBusy(false);
    setFormData(null);
    setFormDataItems([]);
    setPgView('list');
    setPgName({ title: 'Expenses', subtitle: 'Expense vouchers posted to the ledger' });
  };

  const handleChange = (name, value) =>
    setFormData((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!formData.expense_category_id) return setError('Select an expense category');
    if (!formData.branch_id) return setError('Select a branch');
    if (!formData.cash_account_id) return setError('Select the cash/bank ledger');
    if (!formData.amount || Number(formData.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setIsBusy(true);
    try {
      await api.post('/transactions/expense', {
        expense_category_id: formData.expense_category_id,
        branch_id: formData.branch_id,
        cash_account_id: formData.cash_account_id,
        amount: Number(formData.amount),
        date: formData.date,
        narration: formData.narration || undefined,
      });
      toast.success('Expense posted');
      setIsBusy(false);
      handleClose();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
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
    categories,
    branches,
    cashAccounts,
    formDataItems,
    handleCreate,
    handleView,
    handleClose,
    handleChange,
    handleSubmit,
  };
}
