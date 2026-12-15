import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads the sub-ledger balance report for the current branch. */
export function useJLReports() {
  const alert = useAlert();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const load = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/reports/get-sub-ledger-balance');
      const rows = Array.isArray(payload.data)
        ? payload.data.filter((item) => Number(item.balance_amt) !== 0)
        : [];
      setListData(rows);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    listData,
    isBusy,
    error,
    reload: load,
  };
}
