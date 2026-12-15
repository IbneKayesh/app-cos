import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads the login session history for the current society and branch. */
export function useLoginSessions() {
  const alert = useAlert();

  const [listData, setListData] = useState([]);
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
      const payload = await api.post('/member-login/get-all', { limit: 500 });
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

  return {
    listData,
    isBusy,
    error,
    reload: getAll,
  };
}
