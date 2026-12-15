import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

const KIND_CONFIG = {
  savings: { label: 'Savings', endpoint: '/savings-accounts', sourceType: 'Savings' },
  dps: { label: 'DPS', endpoint: '/dps-accounts', sourceType: 'DPS' },
  fdr: { label: 'FDR', endpoint: '/fdr-accounts', sourceType: 'FDR' },
};

const today = () => new Date().toISOString().slice(0, 10);

export function useTransactions(kind) {
  const config = KIND_CONFIG[kind];
  const toast = useToast();
  const alert = useAlert();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [cashAccounts, setCashAccounts] = useState([]);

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
      setListData(
        payload.data.filter((entry) => entry.source_type === config.sourceType),
      );
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, [config.sourceType]);

  useEffect(() => {
    getAll();
  }, [getAll]);

  useEffect(() => {
    api
      .post(`${config.endpoint}/get-all`, { limit: 200 })
      .then((payload) => {
        setAccounts(
          payload.data.map((account) => ({
            value: account.id,
            label: `${account.savings_account_no || account.dps_account_no || account.fdr_account_no || account.loan_account_no || account.account_no || ''} — ${account.member_name ?? ''}`.trim(),
          })),
        );
      })
      .catch(() => {});

    api
      .post('/chart-of-accounts/get-all', { limit: 200 })
      .then((payload) => {
        setCashAccounts(
          payload.data
            .filter((account) => account.account_type === 'ASSET')
            .map((account) => ({
              value: account.id,
              label: `${account.account_code} — ${account.name_en ?? ''}`,
            })),
        );
      })
      .catch(() => {});
  }, [config.endpoint]);

  const openEntry = (type) => {
    setFormData({
      account_id: '',
      transaction_type: type,
      amount: '',
      date: today(),
      cash_account_id: '',
      narration: '',
    });
    setError('');
  };

  const closeEntry = () => {
    setIsBusy(false);
    setFormData(null);
  };

  const handleChange = (name, value) =>
    setFormData((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!formData.account_id) return setError(`Select a ${config.label} account`);
    if (!formData.cash_account_id) return setError('Select a cash/bank ledger');
    if (!formData.amount || Number(formData.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setIsBusy(true);
    try {
      await api.post(`/transactions/${kind}`, formData);
      toast.success(
        `${config.label} ${formData.transaction_type.toLowerCase()} posted`,
      );
      closeEntry();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setIsBusy(false);
    }
  };

  return {
    label: config.label,
    listData,
    isBusy,
    formData,
    accounts,
    cashAccounts,
    openEntry,
    closeEntry,
    handleChange,
    handleSubmit,
  };
}
