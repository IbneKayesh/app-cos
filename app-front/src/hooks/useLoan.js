import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import loans from '@/models/loans.json';

const today = () => new Date().toISOString().slice(0, 10);

const ACTION_DEFAULTS = {
  disburse: () => ({ date: today(), narration: '' }),
  collect: () => ({
    date: today(),
    amount: '',
    narration: '',
  }),
  penalty: () => ({
    penalty_date: today(),
    amount: '',
    reason: '',
  }),
};

/** State and actions for the Loans page. */
export function useLoan() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Loan Account List',
    subtitle: 'Registered loan accounts',
  });

  const [branchOptions, setBranchOptions] = useState([]);
  const [memberOptions, setMemberOptions] = useState([]);
  const [productOptions, setProductOptions] = useState([]);
  const [savingsAccounts, setSavingsAccounts] = useState([]);
  const [cashAccounts, setCashAccounts] = useState([]);

  const [formData, setFormData] = useState(null);

  const [action, setAction] = useState(null);
  const [actionValues, setActionValues] = useState({});
  const [actionSaving, setActionSaving] = useState(false);

  const [scheduleLoan, setScheduleLoan] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/loans/get-all');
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

  const handleGetBranches = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/branches/get-all');
      setBranchOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetMembers = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/members/get-all');
      setMemberOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetProducts = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/products/get-all-products-loan');
      setProductOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetSavingsAccounts = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/savings-accounts/get-all');
      setSavingsAccounts(resp.data);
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
      setCashAccounts(
        resp.data.filter((row) => row.account_type === 'ASSET' && row.status === 'Active'),
      );
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setFormData(toFormValues({}, loans));
    setPgView('form');
    setPgName({
      title: 'New Loan Application',
      subtitle: 'Loan applications, disbursement and collections',
    });
    setError('');
    await handleGetBranches();
    await handleGetMembers();
    await handleGetProducts();
    await handleGetSavingsAccounts();
    await handleGetCashAccounts();
  };

  const handleEdit = async (row) => {
    setFormData({ ...toFormValues(row, loans), id: row.id });
    setPgView('form');
    setPgName({
      title: 'Edit Loan',
      subtitle: 'Update the loan application',
    });
    setError('');
    await handleGetBranches();
    await handleGetMembers();
    await handleGetProducts();
    await handleGetSavingsAccounts();
    await handleGetCashAccounts();
  };

  const handleClose = () => {
    setIsBusy(false);
    setError('');
    setFormData(null);
    setPgView('list');
    setPgName({
      title: 'Loan Account List',
      subtitle: 'Registered loan accounts',
    });
  };

  const handleChange = (name, value) =>
    setFormData((current) => {
      const next = { ...current, [name]: value };
      if (name === 'member_id') next.savings_id = '';
      return next;
    });

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    const errors = validateFields(loans, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(loans, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/loans/update`, { id: formData.id, ...payload });
        toast.success('Loan updated');
      } else {
        await api.post(`/loans/create`, payload);
        toast.success('Loan application submitted for approval');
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
      title: 'Delete loan',
      message: `Delete "${row.loan_account_no || 'this loan'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`/loans/delete`, { id: row.id });
      toast.success('Loan deleted');
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  const approve = async (row) => {
    const confirmed = await confirm({
      title: 'Approve loan',
      message: `Approve "${row.loan_account_no}" for ${row.member_name}?`,
      confirmLabel: 'Approve',
    });
    if (!confirmed) return;

    try {
      await api.post('/loans/approve', { id: row.id, approval_date: today() });
      toast.success('Loan approved');
      await getAll();
    } catch (actionError) {
      setError(actionError.message);
      toast.error(actionError.message);
    }
  };

  const reject = async (row) => {
    const confirmed = await confirm({
      title: 'Reject loan',
      message: `Reject "${row.loan_account_no}" for ${row.member_name}?`,
      confirmLabel: 'Reject',
    });
    if (!confirmed) return;

    try {
      await api.post('/loans/reject', { id: row.id });
      toast.success('Loan rejected');
      await getAll();
    } catch (actionError) {
      setError(actionError.message);
      toast.error(actionError.message);
    }
  };

  const openAction = async (type, row) => {
    setAction({ type, row });
    setActionValues(ACTION_DEFAULTS[type]());
    setError('');
    await handleGetCashAccounts();
  };

  const closeAction = () => {
    setAction(null);
    setActionValues({});
    setActionSaving(false);
  };

  const changeAction = (name, value) =>
    setActionValues((current) => ({ ...current, [name]: value }));

  const submitAction = async (event) => {
    event?.preventDefault();
    if (!action) return;
    if (action.type !== 'disburse' && (!actionValues.amount || Number(actionValues.amount) <= 0)) {
      return setError('Amount must be greater than zero');
    }

    setActionSaving(true);
    setError('');
    try {
      if (action.type === 'disburse') {
        await api.post('/loans/disburse', {
          id: action.row.id,
          date: actionValues.date,
          narration: actionValues.narration || undefined,
        });
        toast.success('Loan disbursed and schedule generated');
      } else if (action.type === 'collect') {
        await api.post('/loans/collect', {
          id: action.row.id,
          amount: Number(actionValues.amount),
          date: actionValues.date,
          narration: actionValues.narration || undefined,
        });
        toast.success('Loan payment collected');
      } else {
        await api.post('/loans/penalty', {
          id: action.row.id,
          amount: Number(actionValues.amount),
          penalty_date: actionValues.penalty_date,
          reason: actionValues.reason || undefined,
        });
        toast.success('Penalty posted');
      }
      closeAction();
      await getAll();
    } catch (actionError) {
      setError(actionError.message);
      toast.error(actionError.message);
      setActionSaving(false);
    }
  };

  const openSchedule = async (row) => {
    setScheduleLoan(row);
    setSchedules([]);
    setScheduleLoading(true);
    try {
      const resp = await api.post('/loans/schedules', { loan_account_id: row.id });
      setSchedules(resp.data);
    } catch (loadError) {
      setError(loadError.message);
      toast.error(loadError.message);
    } finally {
      setScheduleLoading(false);
    }
  };

  const closeSchedule = () => {
    setScheduleLoan(null);
    setSchedules([]);
  };

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    branchOptions,
    memberOptions,
    productOptions,
    savingsAccounts,
    cashAccounts,
    action,
    actionValues,
    actionSaving,
    scheduleLoan,
    schedules,
    scheduleLoading,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
    approve,
    reject,
    openAction,
    closeAction,
    changeAction,
    submitAction,
    openSchedule,
    closeSchedule,
  };
}
