import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/components/ConfirmDialog.jsx';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';

/** Loads one group with its matrix and owns collect / draw / membership actions. */
export function useMemberGroupDetail(id) {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [allMembers, setAllMembers] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    if (!id) return;
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/member-groups/detail', { id });
      setListData(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, [id]);

  useEffect(() => {
    getAll();
  }, [getAll]);

  useEffect(() => {
    api
      .post('/members/get-all', { limit: 200 })
      .then((payload) => setAllMembers(payload.data))
      .catch(() => {});
  }, []);

  const act = async (path, body, message) => {
    setIsBusy(true);
    try {
      const payload = await api.post(path, { group_id: id, ...body });
      setListData(payload.data);
      toast.success(message);
      return payload.meta ?? null;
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
    listData,
    isBusy,
    error,
    allMembers,
    reload: getAll,
    addMember,
    removeMember,
    collect,
    draw,
  };
}
