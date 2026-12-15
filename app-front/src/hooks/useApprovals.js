import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads and reviews the centralized approval queue. */
export function useApprovals() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [typeFilter, setTypeFilter] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/approvals/get-all', {
        limit: 200,
        status: statusFilter || undefined,
        entity_type: typeFilter || undefined,
      });
      setListData(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, [statusFilter, typeFilter]);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const approve = async (row) => {
    const ok = await confirm({
      title: 'Approve request',
      message: `Approve "${row.title}"?`,
      confirmLabel: 'Approve',
    });
    if (!ok) return;
    setIsBusy(true);
    setError('');
    try {
      await api.post('/approvals/approve', { id: row.id });
      toast.success('Request approved');
      await getAll();
    } catch (approveError) {
      setError(approveError.message);
      toast.error(approveError.message);
      setIsBusy(false);
    }
  };

  const reject = async (row) => {
    const ok = await confirm({
      title: 'Reject request',
      message: `Reject "${row.title}"?`,
      confirmLabel: 'Reject',
    });
    if (!ok) return;
    setIsBusy(true);
    setError('');
    try {
      await api.post('/approvals/reject', { id: row.id });
      toast.success('Request rejected');
      await getAll();
    } catch (rejectError) {
      setError(rejectError.message);
      toast.error(rejectError.message);
      setIsBusy(false);
    }
  };

  return {
    listData,
    isBusy,
    error,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    selected,
    setSelected,
    getAll,
    approve,
    reject,
  };
}
