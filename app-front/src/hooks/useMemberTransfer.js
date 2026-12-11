import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';

const today = () => new Date().toISOString().slice(0, 10);

/** State and actions for transferring savings between two members. */
export function useMemberTransfer() {
  const toast = useToast();
  const alert = useAlert();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState([]);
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
      setRows(payload.data.filter((entry) => entry.source_type === 'Member Transfer'));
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
      .post('/savings-accounts/list', { limit: 200 })
      .then((payload) =>
        setAccounts(
          payload.data.map((row) => ({
            value: row.id,
            label: `${row.account_no ?? ''} — ${row.member_name ?? ''}`.trim(),
          })),
        ),
      )
      .catch(() => {});
  }, []);

  const openTransfer = () => {
    setValues({
      from_savings_account_id: '',
      to_savings_account_id: '',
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

  const changeField = (name, value) =>
    setValues((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!values.from_savings_account_id || !values.to_savings_account_id) {
      return setError('Select both savings accounts');
    }
    if (values.from_savings_account_id === values.to_savings_account_id) {
      return setError('Choose two different savings accounts');
    }
    if (!values.amount || Number(values.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setSaving(true);
    try {
      await api.post('/transactions/member-transfer', {
        from_savings_account_id: values.from_savings_account_id,
        to_savings_account_id: values.to_savings_account_id,
        amount: Number(values.amount),
        date: values.date,
        narration: values.narration || undefined,
      });
      toast.success('Member transfer posted');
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
    accounts,
    open,
    values,
    saving,
    openTransfer,
    closeTransfer,
    changeField,
    handleSubmit,
  };
}
