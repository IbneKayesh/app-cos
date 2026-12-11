import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import config from '@/models/dps-schedules.json';
import { useAlert } from '@/hooks/useAlert.jsx';

/** Installments for one DPS account (or every account when no id is given). */
export function useDpsSchedule(accountId) {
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
      const payload = await api.post(`${config.endpoint}/get-all`, {
        limit: 200,
        ...(accountId ? { dps_account_id: accountId } : {}),
      });
      setListData(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, [accountId]);

  useEffect(() => {
    getAll();
  }, [getAll]);

  return { listData, isBusy, error, reload: getAll };
}
