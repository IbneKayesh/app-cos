import { useCallback, useEffect, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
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
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [tab, setTab] = useState('pnl');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [branchId, setBranchId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [partyId, setPartyId] = useState('');

  const [listData, setListData] = useState(null);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Reports',
    subtitle: 'Financial reports',
  });

  const [branches, setBranches] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [parties, setParties] = useState([]);

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const handleGetBranches = async () => {
    setError('');
    try {
      const resp = await api.post('/branches/get-all');
      setBranches(
        resp.data.map((branch) => ({
          value: branch.id,
          label: `${branch.branch_code} — ${branch.name_en ?? ''}`,
        })),
      );
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const handleGetChartOfAccounts = async () => {
    setError('');
    try {
      const resp = await api.post('/chart-of-accounts/get-all');
      setAccounts(
        resp.data.map((account) => ({
          value: account.id,
          label: `${account.account_code} — ${account.name_en ?? ''}`,
        })),
      );
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const handleGetParties = async () => {
    setError('');
    try {
      const resp = await api.post('/parties/get-all');
      setParties(
        resp.data.map((party) => ({
          value: party.id,
          label: party.party_name ?? '',
        })),
      );
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    handleGetBranches();
    handleGetChartOfAccounts();
    handleGetParties();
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
      const resp = await api.post(endpoint, body);
      setListData(resp.data);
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
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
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
    branches,
    accounts,
    parties,
    run,
  };
}

/** Loads the sub-ledger balance report for the current branch. */
export function useJLReports() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [formData, setFormData] = useState({});
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Sub-Ledger Balance',
    subtitle: 'Sub-ledger balance report',
  });

  useEffect(() => {
    if (error) alert.danger(error);
    else alert.hide();
  }, [error, alert]);

  const load = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/reports/get-sub-ledger-balance');
      const rows = Array.isArray(resp.data)
        ? resp.data.filter((item) => Number(item.balance_amt) !== 0)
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
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    reload: load,
  };
}
