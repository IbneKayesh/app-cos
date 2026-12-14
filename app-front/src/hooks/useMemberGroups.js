import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { toFormValues, validateFields, toPayload } from '@/models/validate.js';
import memberGroups from '@/models/member-groups.json';

/** State and actions for the Member Groups list page. */
export function useMemberGroups() {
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
      const payload = await api.post(`/member-groups/get-all`, { limit: 200 });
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
      .then((payload) =>
        setBranchOptions(payload.data.map((row) => ({ value: row.id, label: row.name_en }))),
      )
      .catch(() => {});
  }, []);

  const handleCreate = () => {
    setFormData(toFormValues({}, memberGroups));
    setError('');
  };

  const handleEdit = (row) => {
    setFormData({ ...toFormValues(row, memberGroups), id: row.id });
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

    const errors = validateFields(memberGroups, formData);
    if (errors.length) {
      setError(errors[0]);
      return;
    }

    const payload = toPayload(memberGroups, formData);

    setIsBusy(true);
    try {
      if (formData.id) {
        await api.post(`/member-groups/update`, { id: formData.id, ...payload });
        toast.success('Member group updated');
      } else {
        await api.post(`/member-groups/create`, payload);
        toast.success('Member group created');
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
      title: 'Delete member group',
      message: `Delete "${row.group_name}" with all its deposits and winners? This cannot be undone.`,
      confirmLabel: 'Delete',
    });
    if (!confirmed) return;

    try {
      await api.post(`/member-groups/delete`, { id: row.id });
      toast.success('Member group deleted');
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
