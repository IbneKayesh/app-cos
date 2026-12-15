import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useAlert } from '@/context/AlertContext.jsx';

/** Loads one party's sub-ledger with journal lines and running balance. */
export function usePartySubledger() {
  const alert = useAlert();

  const [partyId, setPartyId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const [parties, setParties] = useState([]);
  const [branches, setBranches] = useState([]);
  const [listData, setListData] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  useEffect(() => {
    Promise.all([
      api.post('/parties/get-all', { limit: 200 }),
      api.post('/branches/get-all', { limit: 200 }),
    ])
      .then(([partyPayload, branchPayload]) => {
        setParties(
          partyPayload.data.map((party) => ({
            value: party.id,
            label: `${party.party_name ?? ''}${party.account_name ? ` — ${party.account_name}` : ''}`,
          })),
        );
        setBranches(
          branchPayload.data.map((branch) => ({
            value: branch.id,
            label: `${branch.branch_code} — ${branch.name_en ?? ''}`,
          })),
        );
      })
      .catch(() => {});
  }, []);

  const run = useCallback(async () => {
    if (!partyId) {
      setListData(null);
      return;
    }

    setIsBusy(true);
    setError('');
    try {
      const payload = await api.post('/reports/party-sub-ledger', {
        party_id: partyId,
        branch_id: branchId || undefined,
        from: from || undefined,
        to: to || undefined,
      });
      setListData(payload.data);
    } catch (runError) {
      setListData(null);
      setError(runError.message);
    } finally {
      setIsBusy(false);
    }
  }, [partyId, branchId, from, to]);

  useEffect(() => {
    run();
  }, [run]);

  return {
    partyId,
    setPartyId,
    branchId,
    setBranchId,
    from,
    setFrom,
    to,
    setTo,
    parties,
    branches,
    listData,
    isBusy,
    error,
    run,
  };
}
