import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads centralized notifications and exposes read actions. */
export function useNotifications() {
  const toast = useToast();
  const alert = useAlert();

  const [listData, setListData] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const [listPayload, countPayload] = await Promise.all([
        api.post('/notifications/get-all', { limit: 200 }),
        api.post('/notifications/unread-count'),
      ]);
      setListData(listPayload.data);
      setUnreadCount(countPayload.data.count);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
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
    listData,
    unreadCount,
    isBusy,
    error,
    getAll,
    markRead,
    markAllRead,
  };
}
