import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
import { toFormValues, validateField } from '@/lib/useResourcePage.js';
import config from '@/models/members.json';

/** State and actions for the Members page (list, create, edit and delete). */
export function useMember() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [branchOptions, setBranchOptions] = useState([]);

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
      .then((payload) => {
        setBranchOptions(
          payload.data.map((branch) => ({ value: branch.id, label: branch.name_en })),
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

    const isEdit = Boolean(formData?.id);
    const errors = config.fields
      .map((field) => validateField(field, formData[field.name], isEdit))
      .filter(Boolean);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = {};
    for (const field of config.fields) {
      const raw = formData[field.name];
      // Keep the existing password when formData.
      if (field.onlyOnCreate && isEdit && (raw === undefined || raw === '')) continue;
      payload[field.name] = raw === undefined || raw === '' ? null : raw;
    }

    setIsBusy(true);
    try {
      if (isEdit) {
        await api.post(`${config.endpoint}/update`, { id: formData.id, ...payload });
        toast.success('Member updated');
      } else {
        await api.post(`${config.endpoint}/create`, payload);
        toast.success('Member created');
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
      title: 'Delete member',
      message: `Delete "${row.name_en || row.member_no || 'this member'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`${config.endpoint}/delete`, { id: row.id });
      toast.success('Member deleted');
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
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}

/** Loads one member with savings, DPS and journals for the profile and statement. */
export function useMemberProfile(id) {
  const alert = useAlert();
  const [listData, setListData] = useState(null);
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  useEffect(() => {
    let cancelled = false;

    setIsBusy(true);
    setError('');

    api
      .post('/members/profile', { id })
      .then((payload) => {
        if (!cancelled) setListData(payload.data);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message);
      })
      .finally(() => {
        if (!cancelled) setIsBusy(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const savings = listData?.savings ?? [];
  const dps = listData?.dps ?? [];
  const fdr = listData?.fdr ?? [];
  const groups = listData?.groups ?? [];
  const journals = listData?.journals ?? [];

  const sum = (rows, key) =>
    rows.reduce((total, row) => total + Number(row[key] || 0), 0);

  return {
    listData,
    isBusy,
    error,
    totals: {
      openingDeposit: sum(savings, 'opening_deposit'),
      maturityAmount: sum(dps, 'expected_maturity_amount'),
      fdrPrincipal: sum(fdr, 'principal_amount'),
      groupDeposits: sum(groups, 'total_deposited'),
      journalDebit: sum(journals, 'total_debit'),
    },
  };
}
