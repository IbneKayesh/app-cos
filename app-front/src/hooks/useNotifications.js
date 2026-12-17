import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads centralized notifications and exposes read actions. */
export function useNotifications() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Notification List',
    subtitle: 'System notifications',
  });

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const handleGetNotifications = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/notifications/get-all');
      setListData(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetUnreadCount = async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/notifications/unread-count');
      setUnreadCount(resp.data.count);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const getAll = useCallback(async () => {
    await handleGetNotifications();
    await handleGetUnreadCount();
  }, []);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const markRead = async (row) => {
    if (row.status === 'Read') return;
    setIsBusy(true);
    setError('');
    try {
      await api.post('/notifications/mark-read', { id: row.id });
      await getAll();
    } catch (markError) {
      setError(markError.message);
      toast.error(markError.message);
      setIsBusy(false);
    }
  };

  const markAllRead = async () => {
    setIsBusy(true);
    setError('');
    try {
      await api.post('/notifications/mark-all-read');
      toast.success('All notifications marked as read');
      await getAll();
    } catch (markError) {
      setError(markError.message);
      toast.error(markError.message);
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
    unreadCount,
    getAll,
    markRead,
    markAllRead,
  };
}
