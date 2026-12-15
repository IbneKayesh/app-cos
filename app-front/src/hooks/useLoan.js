import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import loans from '@/models/loans.json';

const today = () => new Date().toISOString().slice(0, 10);

function toOptions(rows, label) {
  return rows.map((row) => ({
    value: row.id,
    label: typeof label === 'function' ? label(row) : row[label] ?? row.id,
  }));
}

const ACTION_DEFAULTS = {
  disburse: () => ({ date: today(), cash_account_id: '', narration: '' }),
  collect: () => ({
    date: today(),
    cash_account_id: '',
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
      const payload = await api.post('/loans/get-all', { limit: 200 });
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
    Promise.all([
      api.post('/branches/get-all', { limit: 200 }),
      api.post('/members/get-all', { limit: 200 }),
      api.post('/products/get-all-products-loan', { limit: 200 }),
      api.post('/savings-accounts/get-all', { limit: 200 }),
      api.post('/chart-of-accounts/get-all', { limit: 200 }),
    ])
      .then(([branches, members, products, savings, chart]) => {
        setBranchOptions(toOptions(branches.data, 'name_en'));
        setMemberOptions(
          toOptions(members.data, (row) => `${row.member_no} — ${row.name_en ?? ''}`),
        );
        setProductOptions(
          toOptions(products.data, (row) => `${row.product_code} — ${row.name_en ?? ''}`),
        );
        setSavingsAccounts(savings.data);
        setCashAccounts(
          toOptions(
            chart.data.filter((row) => row.account_type === 'ASSET' && row.status === 'Active'),
            (row) => `${row.account_code} — ${row.name_en ?? ''}`,
          ),
        );
      })
      .catch((loadError) => setError(loadError.message));
  }, []);

  const handleCreate = () => {
    setFormData(toFormValues({}, loans));
    setError('');
  };

  const handleEdit = (row) => {
    setFormData({ ...toFormValues(row, loans), id: row.id });
    setError('');
  };

  const handleClose = () => {
    setIsBusy(false);
    setError('');
    setFormData(null);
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

  const openAction = (type, row) => {
    setAction({ type, row });
    setActionValues(ACTION_DEFAULTS[type]());
    setError('');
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
    if (action.type !== 'penalty' && !actionValues.cash_account_id) {
      return setError('Select the cash/bank ledger');
    }
    if (action.type !== 'disburse' && (!actionValues.amount || Number(actionValues.amount) <= 0)) {
      return setError('Amount must be greater than zero');
    }

    setActionSaving(true);
    setError('');
    try {
      if (action.type === 'disburse') {
        await api.post('/loans/disburse', {
          id: action.row.id,
          cash_account_id: actionValues.cash_account_id,
          date: actionValues.date,
          narration: actionValues.narration || undefined,
        });
        toast.success('Loan disbursed and schedule generated');
      } else if (action.type === 'collect') {
        await api.post('/loans/collect', {
          id: action.row.id,
          cash_account_id: actionValues.cash_account_id,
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
      const payload = await api.post('/loans/schedules', { loan_account_id: row.id });
      setSchedules(payload.data);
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
    listData,
    isBusy,
    error,
    branchOptions,
    memberOptions,
    productOptions,
    savingsAccounts,
    cashAccounts,
    formData,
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
