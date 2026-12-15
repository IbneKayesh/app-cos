import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

const today = () => new Date().toISOString().slice(0, 10);

export const TRANSFER_TYPES = [
  { value: 'savings', label: 'Savings', endpoint: '/savings-accounts' },
  { value: 'dps', label: 'DPS', endpoint: '/dps-accounts' },
  { value: 'fdr', label: 'FDR', endpoint: '/fdr-accounts' },
  { value: 'loan', label: 'Loan', endpoint: '/loans' },
];

function accountLabel(row) {
  const no = row.savings_account_no || row.dps_account_no || row.fdr_account_no || row.loan_account_no || row.account_no || row.loan_no || row.fdr_no || '';
  return `${no} — ${row.member_name ?? ''}`;
}

/** State and actions for the inter-product transfer page. */
export function useTransfer() {
  const toast = useToast();
  const alert = useAlert();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [accountsByType, setAccountsByType] = useState({});
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/journals/get-all', {
        source_type: 'Transfer',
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
    Promise.all(
      TRANSFER_TYPES.map(async (type) => {
        const payload = await api.post(`${type.endpoint}/get-all`, { limit: 200 });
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
    setFormData({
      from_type: 'savings',
      from_account_id: '',
      to_type: 'loan',
      to_account_id: '',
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

  const handleChange = (name, value) => {
    setFormData((current) => {
      const next = { ...current, [name]: value };
      if (name === 'from_type') next.from_account_id = '';
      if (name === 'to_type') next.to_account_id = '';
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!formData.from_account_id || !formData.to_account_id) {
      return setError('Select both the source and destination accounts');
    }
    if (!formData.amount || Number(formData.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setIsBusy(true);
    try {
      await api.post('/transactions/transfer', {
        from_type: formData.from_type,
        from_account_id: formData.from_account_id,
        to_type: formData.to_type,
        to_account_id: formData.to_account_id,
        amount: Number(formData.amount),
        date: formData.date,
        narration: formData.narration || undefined,
      });
      toast.success('Transfer posted');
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
    accountsByType,
    formData,
    openTransfer,
    closeTransfer,
    handleChange,
    handleSubmit,
    accountsFor: (type) => accountsByType[type] ?? [],
  };
}
