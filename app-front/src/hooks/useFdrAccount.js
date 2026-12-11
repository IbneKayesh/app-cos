import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/fdr-accounts.json';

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
        toast.success('FDR account updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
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
      await api.post(`${config.endpoint}/delete`, { id: row.id });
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
