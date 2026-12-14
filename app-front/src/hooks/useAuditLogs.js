import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads the audit trail and tracks the entry opened in the detail dialog. */
export function useAuditLogs() {
  const alert = useAlert();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/audit-logs/get-all', { limit: 200 });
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
    selected,
    openEntry: setSelected,
    closeEntry: () => setSelected(null),
    reload: getAll,
  };
}
