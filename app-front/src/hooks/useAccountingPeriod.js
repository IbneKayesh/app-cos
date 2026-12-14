import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import accountingPeriods from '@/models/accounting-periods.json';

/** State and actions for the Accounting Periods page. */
export function useAccountingPeriod() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [yearOptions, setYearOptions] = useState([]);

  const [formData, setFormData] = useState({});

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post(`/accounting-periods/get-all`, { limit: 200 });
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
      .post('/financial-years/get-all', { limit: 200 })
      .then((payload) => {
        setYearOptions(
          payload.data.map((year) => ({ value: year.id, label: year.year_name })),
        );
      })
      .catch(() => {});
  }, []);

  const handleCreate = () => {
    setFormData(toFormValues({}, accountingPeriods));
    setError('');
  };

  const handleEdit = (row) => {
    setFormData({ ...toFormValues(row, accountingPeriods), id: row.id });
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

    const errors = validateFields(accountingPeriods, formData);

    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(accountingPeriods, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/accounting-periods/update`, { id: formData.id, ...payload });
        toast.success('Accounting period updated');
      } else {
        await api.post(`/accounting-periods/create`, payload);
        toast.success('Accounting period created');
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
      title: 'Delete accounting period',
      message: `Delete "${row.period_name || 'this period'}"? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`/accounting-periods/delete`, { id: row.id });
      toast.success('Accounting period deleted');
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
    yearOptions,
    formData,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}
