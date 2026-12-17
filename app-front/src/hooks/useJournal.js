import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '@/api/client.js';
import { useConfirm } from '@/context/ConfirmDialog.jsx';
import { useToast } from '@/context/Toast.jsx';
import { useAlert } from '@/context/AlertContext.jsx';
import { formatMoney } from '@/lib/format.js';

let lineSequence = 0;

function createLine() {
  lineSequence += 1;
  return {
    key: lineSequence,
    account_id: '',
    party_id: '',
    description: '',
    debit: '',
    credit: '',
  };
}

function createForm() {
  return {
    journal_no: '',
    journal_date: new Date().toISOString().slice(0, 10),
    journal_type: 'Receipt',
    source_type: 'Savings',
    narration: '',
    branch_id: '',
    financial_year_id: '',
    accounting_period_id: '',
  };
}

const EMPTY_OPTIONS = {
  branches: [],
  years: [],
  periods: [],
  accounts: [],
  parties: [],
};

/** State and actions for the Journals page (list, detail and create). */
export function useJournal() {
  const toast = useToast();
  const alert = useAlert();
  const confirm = useConfirm();

  const [listData, setListData] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const [pgView, setPgView] = useState('list');
  const [pgName, setPgName] = useState({
    title: 'Journal List',
    subtitle: 'Posted journal vouchers',
  });

  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');

  const [formData, setFormData] = useState(null);
  const [lines, setLines] = useState(() => [createLine(), createLine()]);
  const [formError, setFormError] = useState('');
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [optionsError, setOptionsError] = useState('');

  const alertText = error || detailError || formError || optionsError;

  useEffect(() => {
    if (alertText) alert.danger(alertText);
    else alert.hide();
  }, [alertText, alert]);

  const getAll = useCallback(async () => {
    setIsBusy(true);
    setError('');
    try {
      const resp = await api.post('/journals/get-all');
      setListData(resp.data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  }, []);

  useEffect(() => {
    getAll();
  }, [getAll]);

  const handleGetBranches = async () => {
    setIsBusy(true);
    setOptionsError('');
    try {
      const resp = await api.post('/branches/get-all');
      setOptions((current) => ({
        ...current,
        branches: resp.data,
      }));
    } catch (loadError) {
      setOptionsError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetFinancialYears = async () => {
    setIsBusy(true);
    setOptionsError('');
    try {
      const resp = await api.post('/financial-years/get-all');
      setOptions((current) => ({
        ...current,
        years: resp.data,
      }));
    } catch (loadError) {
      setOptionsError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetAccountingPeriods = async () => {
    setIsBusy(true);
    setOptionsError('');
    try {
      const resp = await api.post('/accounting-periods/get-all');
      setOptions((current) => ({
        ...current,
        periods: resp.data,
      }));
    } catch (loadError) {
      setOptionsError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetChartOfAccounts = async () => {
    setIsBusy(true);
    setOptionsError('');
    try {
      const resp = await api.post('/chart-of-accounts/get-all');
      setOptions((current) => ({
        ...current,
        accounts: resp.data,
      }));
    } catch (loadError) {
      setOptionsError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const handleGetParties = async () => {
    setIsBusy(true);
    setOptionsError('');
    try {
      const resp = await api.post('/parties/get-all');
      setOptions((current) => ({
        ...current,
        parties: resp.data,
      }));
    } catch (loadError) {
      setOptionsError(loadError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const openDetail = async (row) => {
    setDetailError('');
    try {
      const resp = await api.post('/journals/get', { id: row.id });
      setDetail(resp.data);
    } catch (loadError) {
      setDetailError(loadError.message);
    }
  };

  const closeDetail = () => setDetail(null);

  const handleReverseDetail = async () => {
    if (!detail || detail.status !== 'Active') return;
    const confirmed = await confirm({
      title: 'Reverse journal entry',
      message: `Reverse ${detail.journal_no}? This creates an opposite entry and marks the original as Inactive.`,
      confirmLabel: 'Reverse',
    });
    if (!confirmed) return;
    setIsBusy(true);
    setDetailError('');
    try {
      const resp = await api.post('/journals/reverse', { id: detail.id });
      toast.success('Journal entry reversed');
      setDetail(resp.data);
      await getAll();
    } catch (reverseError) {
      setDetailError(reverseError.message);
      toast.error(reverseError.message);
    } finally {
      setIsBusy(false);
    }
  };

  const lineRows = useMemo(
    () =>
      (detail?.lines ?? []).map((line) => ({
        ...line,
        account: `${line.account_code} — ${line.account_name}`,
      })),
    [detail],
  );

  const totals = useMemo(
    () =>
      lines.reduce(
        (sum, line) => ({
          debit: sum.debit + Number(line.debit || 0),
          credit: sum.credit + Number(line.credit || 0),
        }),
        { debit: 0, credit: 0 },
      ),
    [lines],
  );

  const balanced = totals.debit > 0 && Math.abs(totals.debit - totals.credit) < 0.005;

  const handleCreate = async () => {
    setFormData(createForm());
    setLines([createLine(), createLine()]);
    setPgView('form');
    setPgName({
      title: 'New Journal Entry',
      subtitle: 'Post a balanced journal voucher',
    });
    setFormError('');
    await handleGetBranches();
    await handleGetFinancialYears();
    await handleGetAccountingPeriods();
    await handleGetChartOfAccounts();
    await handleGetParties();
  };

  const handleClose = () => {
    setFormData(null);
    setFormError('');
    setIsBusy(false);
    setPgView('list');
    setPgName({
      title: 'Journal List',
      subtitle: 'Posted journal vouchers',
    });
  };

  const updateForm = (field, value) =>
    setFormData((current) => ({ ...current, [field]: value }));

  const updateLine = (key, field, value) => {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, [field]: value } : line)),
    );
  };

  const addLine = () => setLines((current) => [...current, createLine()]);

  const removeLine = (key) => {
    setLines((current) => current.filter((line) => line.key !== key));
  };

  const handleSubmit = async (event) => {
    event?.preventDefault();
    setFormError('');

    const required = [
      ['branch_id', 'Branch'],
      ['financial_year_id', 'Financial year'],
      ['accounting_period_id', 'Accounting period'],
      ['journal_date', 'Journal date'],
      ['narration', 'Narration'],
    ];
    const missing = required.filter(([key]) => !formData[key]).map(([, label]) => label);
    if (missing.length) {
      setFormError(`Please fill: ${missing.join(', ')}`);
      return;
    }

    if (lines.length < 2) {
      setFormError('A journal entry needs at least two lines');
      return;
    }

    for (const [index, line] of lines.entries()) {
      if (!line.account_id || !line.party_id || !line.description) {
        setFormError(`Line ${index + 1} needs an account, a party and a description`);
        return;
      }
      const debit = Number(line.debit || 0);
      const credit = Number(line.credit || 0);
      if ((debit > 0 && credit > 0) || (debit === 0 && credit === 0)) {
        setFormError(`Line ${index + 1} needs either a debit or a credit amount`);
        return;
      }
    }

    if (!balanced) {
      setFormError(
        `Entry is not balanced: debit ${formatMoney(totals.debit)} vs credit ${formatMoney(
          totals.credit,
        )}`,
      );
      return;
    }

    setIsBusy(true);
    try {
      await api.post('/journals/create', {
        ...formData,
        lines: lines.map((line) => ({
          account_id: line.account_id,
          party_id: line.party_id,
          description: line.description,
          debit: Number(line.debit || 0),
          credit: Number(line.credit || 0),
        })),
      });
      toast.success('Journal entry created');
      setIsBusy(false);
      handleClose();
      await getAll();
    } catch (createError) {
      setFormError(createError.message);
      toast.error(createError.message);
      setIsBusy(false);
    }
  };


  return {
    pgView,
    pgName,
    isBusy,
    error,
    listData,
    formData,
    detail,
    detailError,
    lineRows,
    lines,
    formError,
    options,
    optionsError,
    totals,
    balanced,
    openDetail,
    closeDetail,
    handleReverseDetail,
    handleCreate,
    handleClose,
    updateForm,
    updateLine,
    addLine,
    removeLine,
    handleSubmit,
  };
}
