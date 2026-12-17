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
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Member Group List',
    subtitle: 'Registered member groups',
  });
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
      const resp = await api.post(`/member-groups/get-all`);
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

  const handleGetBranches = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/branches/get-all');
      setBranchOptions(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async () => {
    setFormData(toFormValues({}, memberGroups));
    setPgView('form');
    setPgName({
      title: 'New Member Group',
      subtitle: 'Set the equal share value and the number of members',
    });
    setError('');
    await handleGetBranches();
  };

  const handleEdit = async (row) => {
    setFormData({ ...toFormValues(row, memberGroups), id: row.id });
    setPgView('form');
    setPgName({
      title: 'Edit Member Group',
      subtitle: 'Set the equal share value and the number of members',
    });
    setError('');
    await handleGetBranches();
  };

  const handleClose = () => {
    setIsBusy(false);
    setError('');
    setFormData(null);
    setPgView('list');
    setPgName({
      title: 'Member Group List',
      subtitle: 'Registered member groups',
    });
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
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    branchOptions,
    handleCreate,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
}

/** Loads one group with its matrix and owns collect / draw / membership actions. */
export function useMemberGroupDetail(id) {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState(null);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Member Group Detail',
    subtitle: 'Group members, deposits and winners',
  });
  const [allMembers, setAllMembers] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const handleGetAllMembers = async () => {
    try {
      const resp = await api.post('/members/get-all');
      setAllMembers(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const getAll = useCallback(async () => {
    if (!id) return;
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/member-groups/detail', { id });
      setListData(resp.data);
      const header = resp.data?.group;
      if (header) {
        setPgName({
          title: `${header.group_no} — ${header.group_name}`,
          subtitle: `${header.branch_name || 'No branch'} · ${header.member_limit} members`,
        });
      }
      await handleGetAllMembers();
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, [id]);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const act = async (path, body, message) => {
    setIsBusy(true);
    try {
      const resp = await api.post(path, { group_id: id, ...body });
      setListData(resp.data);
      toast.success(message);
      return resp.meta ?? null;
    } catch (actionError) {
      toast.error(actionError.message);
      return null;
    } finally {
      setIsBusy(false);
    }
  };

  const addMember = (memberId) => {
    if (!memberId) {
      toast.error('Select a member first');
      return null;
    }
    return act('/member-groups/add-member', { member_id: memberId }, 'Member added');
  };

  const removeMember = async (member) => {
    const confirmed = await confirm({
      title: 'Remove member',
      message: `Remove "${member.name_en}" from this group?`,
      confirmLabel: 'Remove',
    });
    if (!confirmed) return null;
    return act(
      '/member-groups/remove-member',
      { member_id: member.member_id },
      'Member removed',
    );
  };

  const collect = () =>
    act('/member-groups/collect', {}, 'Month collected from every member');

  const draw = (winnerMemberId) =>
    act(
      '/member-groups/draw',
      winnerMemberId ? { winner_member_id: winnerMemberId } : {},
      'Winner drawn',
    );

  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    allMembers,
    reload: getAll,
    addMember,
    removeMember,
    collect,
    draw,
  };
}
