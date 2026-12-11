import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';

const today = () => new Date().toISOString().slice(0, 10);

export const TRANSFER_TYPES = [
  { value: 'savings', label: 'Savings', endpoint: '/savings-accounts' },
  { value: 'dps', label: 'DPS', endpoint: '/dps-accounts' },
  { value: 'fdr', label: 'FDR', endpoint: '/fdr-accounts' },
  { value: 'loan', label: 'Loan', endpoint: '/loans' },
];

function accountLabel(row) {
  return `${row.account_no || row.loan_no || row.fdr_no} — ${row.member_name ?? ''}`;
}

/** State and actions for the inter-product transfer page. */
export function useTransfer() {
  const toast = useToast();
  const alert = useAlert();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accountsByType, setAccountsByType] = useState({});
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
      setRows(payload.data.filter((entry) => entry.source_type === 'Transfer'));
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
    Promise.all(
      TRANSFER_TYPES.map(async (type) => {
        const payload = await api.post(`${type.endpoint}/list`, { limit: 200 });
        return [
          type.value,
          payload.data.map((row) => ({ value: row.id, label: accountLabel(row) })),
        ];
      }),
    )
      .then((entries) => setAccountsByType(Object.fromEntries(entries)))
      .catch(() => {});
  }, []);

  const openTransfer = () => {
    setValues({
      from_type: 'savings',
      from_account_id: '',
      to_type: 'loan',
      to_account_id: '',
      amount: '',
      date: today(),
      narration: '',
    });
    setError('');
    setOpen(true);
  };

  const closeTransfer = () => {
    setOpen(false);
    setSaving(false);
  };

  const changeField = (name, value) => {
    setValues((current) => {
      const next = { ...current, [name]: value };
      if (name === 'from_type') next.from_account_id = '';
      if (name === 'to_type') next.to_account_id = '';
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!values.from_account_id || !values.to_account_id) {
      return setError('Select both the source and destination accounts');
    }
    if (!values.amount || Number(values.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setSaving(true);
    try {
      await api.post('/transactions/transfer', {
        from_type: values.from_type,
        from_account_id: values.from_account_id,
        to_type: values.to_type,
        to_account_id: values.to_account_id,
        amount: Number(values.amount),
        date: values.date,
        narration: values.narration || undefined,
      });
      toast.success('Transfer posted');
      setSaving(false);
      closeTransfer();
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
    accountsByType,
    open,
    values,
    saving,
    openTransfer,
    closeTransfer,
    changeField,
    handleSubmit,
    accountsFor: (type) => accountsByType[type] ?? [],
  };
}
