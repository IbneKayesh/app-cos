import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import config from '@/models/dps-schedules.json';
import { useAlert } from '@/hooks/useAlert.jsx';

/** Installments for one DPS account (or every account when no id is given). */
export function useDpsSchedule(accountId) {
  const alert = useAlert();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.post(`${config.endpoint}/list`, {
        limit: 200,
        ...(accountId ? { dps_account_id: accountId } : {}),
      });
      setRows(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    load();
  }, [load]);

  return { rows, loading, error, reload: load };
}
