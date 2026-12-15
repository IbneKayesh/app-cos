import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

const today = () => new Date().toISOString().slice(0, 10);

/** State and actions for transferring savings between two members. */
export function useMemberTransfer() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/journals/get-all', {
        source_type: 'Member Transfer',
        limit: 200,
      });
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
      .post('/savings-accounts/get-all', { limit: 200 })
      .then((payload) =>
        setAccounts(
          payload.data.map((row) => ({
            value: row.id,
            label: `${row.savings_account_no || row.account_no || ''} — ${row.member_name ?? ''}`.trim(),
          })),
        ),
      )
      .catch(() => {});
  }, []);

  const openTransfer = () => {
    setFormData({
      from_savings_account_id: '',
      to_savings_account_id: '',
      amount: '',
      date: today(),
      narration: '',
    });
    setError('');
  };

  const closeTransfer = () => {
    setIsBusy(false);
    setFormData(null);
  };

  const handleChange = (name, value) =>
    setFormData((current) => ({ ...current, [name]: value }));

  const openEntry = async (id) => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/journals/get', { id });
      setSelected(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!formData.from_savings_account_id || !formData.to_savings_account_id) {
      return setError('Select both savings accounts');
    }
    if (formData.from_savings_account_id === formData.to_savings_account_id) {
      return setError('Choose two different savings accounts');
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }
    if (!formData.date) {
      return setError('Select a date');
    }

    const confirmed = await confirm({
      title: 'Post Member Transfer',
      message: 'Post this savings transfer between the two members?',
      confirmLabel: 'Post transfer',
    });
    if (!confirmed) return;

    setIsBusy(true);
    try {
      await api.post('/transactions/member-transfer', {
        from_savings_account_id: formData.from_savings_account_id,
        to_savings_account_id: formData.to_savings_account_id,
        amount: Number(formData.amount),
        date: formData.date,
        narration: formData.narration || undefined,
      });
      toast.success('Member transfer posted');
      setIsBusy(false);
      closeTransfer();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setIsBusy(false);
    }
  };

  return {
    listData,
    isBusy,
    accounts,
    formData,
    selected,
    openEntry,
    closeEntry: () => setSelected(null),
    openTransfer,
    closeTransfer,
    handleChange,
    handleSubmit,
  };
}
