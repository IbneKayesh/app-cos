import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useAlert } from '@/context/AlertContext.jsx';

export const REPORT_TABS = [
  { id: 'pnl', label: 'Profit & Loss' },
  { id: 'assets', label: 'Assets' },
  { id: 'liabilities', label: 'Liabilities' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'subledger', label: 'Sub Ledger' },
  { id: 'party', label: 'Party Trial Balance' },
  { id: 'groups', label: 'Member Groups' },
];

/** Loads report filter options and runs the selected journal report. */
export function useReports() {
  const alert = useAlert();

  const [tab, setTab] = useState('pnl');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [branchId, setBranchId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [partyId, setPartyId] = useState('');

  const [listData, setListData] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');

  const [branches, setBranches] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [parties, setParties] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  useEffect(() => {
    Promise.all([
      api.post('/branches/get-all', { limit: 200 }),
      api.post('/chart-of-accounts/get-all', { limit: 200 }),
      api.post('/parties/get-all', { limit: 200 }),
    ])
      .then(([branchPayload, accountPayload, partyPayload]) => {
        setBranches(
          branchPayload.data.map((branch) => ({
            value: branch.id,
            label: `${branch.branch_code} — ${branch.name_en ?? ''}`,
          })),
        );
        setAccounts(
          accountPayload.data.map((account) => ({
            value: account.id,
            label: `${account.account_code} — ${account.name_en ?? ''}`,
          })),
        );
        setParties(
          partyPayload.data.map((party) => ({
            value: party.id,
            label: party.party_name ?? '',
          })),
        );
      })
      .catch(() => {});
  }, []);

  const run = useCallback(async () => {
    const base = { from: from || undefined, to: to || undefined, branch_id: branchId || undefined };

    let endpoint = null;
    const body = { ...base };

    if (tab === 'pnl') endpoint = '/reports/profit-loss';
    if (tab === 'assets') {
      endpoint = '/reports/balances';
      body.account_type = 'ASSET';
    }
    if (tab === 'liabilities') {
      endpoint = '/reports/balances';
      body.account_type = 'LIABILITY';
    }
    if (tab === 'ledger' || tab === 'subledger') {
      if (!accountId) {
        setListData(null);
        setError('');
        setIsBusy(false);
        return;
      }
      endpoint = tab === 'ledger' ? '/reports/ledger' : '/reports/sub-ledger';
      body.account_id = accountId;
      if (partyId) body.party_id = partyId;
    }
    if (tab === 'party') {
      endpoint = '/reports/party-trial-balance';
      if (accountId) body.account_id = accountId;
    }
    if (tab === 'groups') endpoint = '/reports/member-groups';

    setIsBusy(true);
    setError('');
    setListData(null);
    try {
      const payload = await api.post(endpoint, body);
      setListData(payload.data);
    } catch (runError) {
      setListData(null);
      setError(runError.message);
    } finally {
      setIsBusy(false);
    }
  }, [tab, from, to, branchId, accountId, partyId]);

  useEffect(() => {
    run();
  }, [run]);

  return {
    tab,
    setTab,
    from,
    setFrom,
    to,
    setTo,
    branchId,
    setBranchId,
    accountId,
    setAccountId,
    partyId,
    setPartyId,
    listData,
    isBusy,
    error,
    branches,
    accounts,
    parties,
    run,
  };
}
