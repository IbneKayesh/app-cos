import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';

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

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [cashAccounts, setCashAccounts] = useState([]);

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
      setRows(
        payload.data.filter((entry) => entry.source_type === config.sourceType),
      );
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [config.sourceType]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .post(`${config.endpoint}/list`, { limit: 200 })
      .then((payload) => {
        setAccounts(
          payload.data.map((account) => ({
            value: account.id,
            label: `${account.account_no ?? ''} — ${account.member_name ?? ''}`.trim(),
          })),
        );
      })
      .catch(() => {});

    api
      .post('/chart-of-accounts/list', { limit: 200 })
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
    setValues({
      account_id: '',
      transaction_type: type,
      amount: '',
      date: today(),
      cash_account_id: '',
      narration: '',
    });
    setError('');
    setOpen(true);
  };

  const closeEntry = () => {
    setOpen(false);
    setSaving(false);
  };

  const changeField = (name, value) =>
    setValues((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    if (!values.account_id) return setError(`Select a ${config.label} account`);
    if (!values.cash_account_id) return setError('Select a cash/bank ledger');
    if (!values.amount || Number(values.amount) <= 0) {
      return setError('Amount must be greater than zero');
    }

    setSaving(true);
    try {
      await api.post(`/transactions/${kind}`, values);
      toast.success(
        `${config.label} ${values.transaction_type.toLowerCase()} posted`,
      );
      closeEntry();
      await load();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setSaving(false);
    }
  };

  return {
    label: config.label,
    rows,
    loading,
    open,
    values,
    saving,
    accounts,
    cashAccounts,
    openEntry,
    closeEntry,
    changeField,
    handleSubmit,
  };
}
