import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/savings-accounts.json';

/** State and actions for the Savings Accounts page. */
export function useSavingsAccount() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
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
      const payload = await api.post(`${config.endpoint}/get-all`, { limit: 200 });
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
      .post('/member-accounts/get-all', { limit: 200 })
      .then((payload) => {
        setMemberAccountOptions(
          payload.data.map((account) => ({
            value: account.id,
            label: `${account.account_no} — ${account.member_name ?? ''}`,
          })),
        );
      })
      .catch(() => {});

    api
      .post('/parties/get-all', { limit: 200 })
      .then((payload) => {
        setPartyOptions(
          payload.data.map((party) => ({
            value: party.id,
            label: `${party.party_name}${party.account_name ? ` (${party.account_name})` : ''}`,
          })),
        );
      })
      .catch(() => {});

    api
      .post('/chart-of-accounts/get-all', { limit: 200 })
      .then((payload) => {
        setLedgerOptions(
          payload.data.map((account) => ({
            value: account.id,
            label: `${account.account_code} — ${account.name_en ?? ''}`,
          })),
        );
      })
      .catch(() => {});
  }, []);

  const handleCreate = () => {
    setFormData(toFormValues({}, config.fields, config.defaults));
    setError('');
  };

  const handleEdit = (row) => {
    setFormData({ ...toFormValues(row, config.fields, config.defaults), id: row.id });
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

    const errors = config.fields
      .map((field) => validateField(field, formData[field.name], Boolean(formData?.id)))
      .filter(Boolean);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = {};
    for (const field of config.fields) {
      const raw = formData[field.name];
      if (raw === undefined || raw === '') {
        payload[field.name] = null;
      } else if (field.type === 'number') {
        payload[field.name] = Number(raw);
      } else {
        payload[field.name] = raw;
      }
    }

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`${config.endpoint}/update`, { id: formData.id, ...payload });
        toast.success('Savings account updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('Savings account created');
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
      title: 'Delete savings account',
      message: `Delete "${row.account_no || 'this savings account'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('Savings account deleted');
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
