import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

const today = () => new Date().toISOString().slice(0, 10);

/** State and actions for transferring savings between two members. */
export function useMemberTransfer() {
  const toast = useToast();
  const alert = useAlert();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/journals/get-all', { limit: 200 });
      setListData(payload.data.filter((entry) => entry.source_type === 'Member Transfer'));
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
            label: `${row.account_no ?? ''} — ${row.member_name ?? ''}`.trim(),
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
    openTransfer,
    closeTransfer,
    handleChange,
    handleSubmit,
  };
}
