import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import memberTransctions from '@/models/member-transctions.json';

/** State and actions for transferring savings between two members. */
export function useMemberTransfer() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Member Transfer List',
    subtitle: 'Savings transfers between members',
  });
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
      const resp = await api.post('/journals/get-all-source', {
        source_type: 'Member Transfer',
      });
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

  const handleGetSavingsAccounts = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/savings-accounts/get-all');
      setAccounts((resp.data ?? []).filter((row) => row.status === 'Active'));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setError('');
    setFormData(toFormValues({}, memberTransctions));
    setPgView('form');
    setPgName({
      title: 'New Member to Member Transfer',
      subtitle: 'Move savings from one member to another through their sub-ledgers',
    });
    await handleGetSavingsAccounts();
  };

  const handleClose = () => {
    setIsBusy(false);
    setFormData(null);
    setPgView('list');
    setPgName({
      title: 'Member Transfer List',
      subtitle: 'Savings transfers posted between members',
    });
  };

  const handleChange = (name, value) =>
    setFormData((current) => ({ ...current, [name]: value }));

  const openEntry = async (id) => {
    setIsBusy(true);
    setError('');
    try {
      const row = listData.find((item) => item.id === id);
      if (!row) throw new Error('Member transfer not found');
      const linesPayload = await api.post('/journals/get-all-lines', {
        journal_entry_id: id,
      });
      setSelected({ ...row, lines: linesPayload.data ?? [] });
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

    const errors = validateFields(memberTransctions, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(memberTransctions, formData);

    const confirmed = await confirm({
      title: 'Post Member Transfer',
      message: 'Post this savings transfer between the two members?',
      confirmLabel: 'Post transfer',
    });
    if (!confirmed) return;

    setIsBusy(true);
    try {
      const resp = await api.post('/savings-transactions/transfer', payload);
      toast.success(
        response?.data?.status === 'Pending Approval'
          ? response?.meta?.message || 'Transfer request submitted for approval'
          : response?.meta?.message || 'Member transfer posted',
      );
      setIsBusy(false);
      handleClose();
      await getAll();
    } catch (saveError) {
      setError(saveError.message);
      toast.error(saveError.message);
      setIsBusy(false);
    }
  };

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    accounts,
    selected,
    openEntry,
    handleClose,
    handleCreate,
    closeEntry: () => setSelected(null),
    handleChange,
    handleSubmit,
  };
}
