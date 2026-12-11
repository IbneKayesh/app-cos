import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useAlert } from '@/hooks/useAlert.jsx';

/** Loads the audit trail and tracks the entry opened in the detail dialog. */
export function useAuditLogs() {
  const alert = useAlert();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.post('/audit-logs/list', { limit: 200 });
      setRows(payload.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    rows,
    loading,
    error,
    selected,
    openEntry: setSelected,
    closeEntry: () => setSelected(null),
    reload: load,
  };
}
