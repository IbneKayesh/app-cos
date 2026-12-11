import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '@/api/client.js';
import { useToast } from '@/components/Toast.jsx';
import { useAlert } from '@/hooks/useAlert.jsx';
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

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');

  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(createForm);
  const [lines, setLines] = useState(() => [createLine(), createLine()]);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [options, setOptions] = useState(EMPTY_OPTIONS);
  const [optionsError, setOptionsError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const payload = await api.post('/journals/list', { limit: 200 });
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

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.post('/branches/list', { limit: 200 }),
      api.post('/financial-years/list', { limit: 200 }),
      api.post('/accounting-periods/list', { limit: 200 }),
      api.post('/chart-of-accounts/list', { limit: 200 }),
      api.post('/parties/list', { limit: 200 }),
    ])
      .then(([branches, years, periods, chart, parties]) => {
        if (cancelled) return;
        setOptions({
          branches: branches.data.map((row) => ({ value: row.id, label: row.name_en })),
          years: years.data.map((row) => ({ value: row.id, label: row.year_name })),
          periods: periods.data.map((row) => ({ value: row.id, label: row.period_name })),
          accounts: chart.data.map((row) => ({
            value: row.id,
            label: `${row.account_code} — ${row.name_en}`,
          })),
          parties: parties.data.map((row) => ({ value: row.id, label: row.party_name })),
        });
      })
      .catch((loadError) => {
        if (!cancelled) setOptionsError(loadError.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const openDetail = async (row) => {
    setDetailError('');
    try {
      const payload = await api.post('/journals/get', { id: row.id });
      setDetail(payload.data);
    } catch (loadError) {
      setDetailError(loadError.message);
    }
  };

  const closeDetail = () => setDetail(null);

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

  const openCreate = () => {
    setForm(createForm());
    setLines([createLine(), createLine()]);
    setFormError('');
    setCreating(true);
  };

  const closeCreate = () => {
    setCreating(false);
    setFormError('');
    setSaving(false);
  };

  const updateForm = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const updateLine = (key, field, value) => {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, [field]: value } : line)),
    );
  };

  const addLine = () => setLines((current) => [...current, createLine()]);

  const removeLine = (key) => {
    setLines((current) => current.filter((line) => line.key !== key));
  };

  const handleCreate = async (event) => {
    event?.preventDefault();
    setFormError('');

    const required = [
      ['branch_id', 'Branch'],
      ['financial_year_id', 'Financial year'],
      ['accounting_period_id', 'Accounting period'],
      ['journal_date', 'Journal date'],
      ['narration', 'Narration'],
    ];
    const missing = required.filter(([key]) => !form[key]).map(([, label]) => label);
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

    setSaving(true);
    try {
      await api.post('/journals/create', {
        ...form,
        lines: lines.map((line) => ({
          account_id: line.account_id,
          party_id: line.party_id,
          description: line.description,
          debit: Number(line.debit || 0),
          credit: Number(line.credit || 0),
        })),
      });
      toast.success('Journal entry created');
      setSaving(false);
      closeCreate();
      await load();
    } catch (createError) {
      setFormError(createError.message);
      toast.error(createError.message);
      setSaving(false);
    }
  };

  const alertText = error || detailError || formError || optionsError;

  useEffect(() => {
    if (alertText) alert.danger(alertText);
    else alert.hide();
  }, [alertText, alert]);

  return {
    rows,
    loading,
    error,
    detail,
    detailError,
    lineRows,
    creating,
    form,
    lines,
    formError,
    saving,
    options,
    optionsError,
    totals,
    balanced,
    openDetail,
    closeDetail,
    openCreate,
    closeCreate,
    updateForm,
    updateLine,
    addLine,
    removeLine,
    handleCreate,
  };
}
