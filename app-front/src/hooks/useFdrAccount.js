import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import fdrAccounts from '@/models/fdr-accounts.json';

function toOptions(rows, label) {
  return rows.map((row) => ({
    value: row.id,
    label: typeof label === 'function' ? label(row) : row[label] ?? row.id,
  }));
}

/** State and actions for the FDR Accounts page. */
export function useFdrAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);
  const [memberAccountOptions, setMemberAccountOptions] = useState([]);
  const [partyOptions, setPartyOptions] = useState([]);
  const [ledgerOptions, setLedgerOptions] = useState([]);

  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post(`/fdr-accounts/get-all`, { limit: 200 });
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
      .post('/branches/get-all', { limit: 200 })
      .then((payload) => setBranchOptions(toOptions(payload.data, 'name_en')))
      .catch(() => {});

    api
      .post('/member-accounts/get-all', { limit: 200 })
      .then((payload) =>
        setMemberAccountOptions(
          toOptions(payload.data, (row) => `${row.account_no} — ${row.member_name ?? ''}`),
        ),
      )
      .catch(() => {});

    api
      .post('/parties/get-all', { limit: 200 })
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
      .post('/chart-of-accounts/get-all', { limit: 200 })
      .then((payload) =>
        setLedgerOptions(
          toOptions(payload.data, (row) => `${row.account_code} — ${row.name_en ?? ''}`),
        ),
      )
      .catch(() => {});
  }, []);

  const handleCreate = () => {
    setFormData(toFormValues({}, fdrAccounts));
    setError('');
  };

  const handleEdit = (row) => {
    setFormData({ ...toFormValues(row, fdrAccounts), id: row.id });
    setError('');
  };

  const handleClose = () => {
    setIsBusy(false);
    setError('');
    setFormData(null);
  };

  const handleChange = (name, value) =>
    setFormData((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setError('');

    const errors = validateFields(fdrAccounts, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(fdrAccounts, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/fdr-accounts/update`, { id: formData.id, ...payload });
        toast.success('FDR account updated');
      } else {
        await api.post(`/fdr-accounts/create`, payload);
        toast.success('FDR account created');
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
      title: 'Delete FDR account',
      message: `Delete "${row.fdr_no || 'this FDR account'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`/fdr-accounts/delete`, { id: row.id });
      toast.success('FDR account deleted');
      await getAll();
    } catch (deleteError) {
      setError(deleteError.message);
      toast.error(deleteError.message);
    }
  };

  return {
    listData,
    isBusy,
    error,
    branchOptions,
    memberAccountOptions,
    partyOptions,
    ledgerOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
