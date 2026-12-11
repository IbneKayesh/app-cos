import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/loans.json';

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
    cash_account_id: '',
    amount: '',
    reason: '',
  }),
};

/** State and actions for the Loans page. */
export function useLoan() {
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
  const [cashAccounts, setCashAccounts] = useState([]);

  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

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
      .then((payload) => {
        setLedgerOptions(
          toOptions(payload.data, (row) => `${row.account_code} — ${row.name_en ?? ''}`),
        );
        setCashAccounts(
          toOptions(
            payload.data.filter((row) => row.account_type === 'ASSET'),
            (row) => `${row.account_code} — ${row.name_en ?? ''}`,
          ),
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
        toast.success('Loan updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('Loan application created');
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
      title: 'Delete loan',
      message: `Delete "${row.loan_no || 'this loan'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('Loan deleted');
      await load();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  const approve = async (row) => {
    const confirmed = await confirm({
      title: 'Approve loan',
      message: `Approve "${row.loan_no}" for ${row.member_name}?`,
      confirmLabel: 'Approve',
    });
    if (!confirmed) return;

    try {
      await api.post('/loans/approve', { id: row.id, approval_date: today() });
      toast.success('Loan approved');
      await load();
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
    if (!actionValues.cash_account_id) {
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
          cash_account_id: actionValues.cash_account_id,
          amount: Number(actionValues.amount),
          penalty_date: actionValues.penalty_date,
          reason: actionValues.reason || undefined,
        });
        toast.success('Penalty posted');
      }
      closeAction();
      await load();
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
      const payload = await api.post('/loan-schedules/list', {
        loan_id: row.id,
        limit: 200,
      });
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
    rows,
    loading,
    error,
    branchOptions,
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
    cashAccounts,
    editing,
    values,
    saving,
    action,
    actionValues,
    actionSaving,
    scheduleLoan,
    schedules,
    scheduleLoading,
    openCreate,
    openEdit,
    closeModal,
    changeField,
    handleSubmit,
    handleDelete,
    approve,
    openAction,
    closeAction,
    changeAction,
    submitAction,
    openSchedule,
    closeSchedule,
  };
}
