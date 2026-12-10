import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import Button from '../components/Button.jsx';
import DataTable from '../components/DataTable.jsx';
import Dropdown from '../components/Dropdown.jsx';
import Input from '../components/Input.jsx';
import Modal from '../components/Modal.jsx';
import PageCard, { PageCardBody, PageCardHeader } from '../components/PageCard.jsx';
import { useToast } from '../components/Toast.jsx';
import { formatDate, formatMoney } from '../lib/format.js';

const LIST_COLUMNS = [
  { key: 'journal_no', label: 'Journal No' },
  { key: 'journal_date', label: 'Date', type: 'date' },
  { key: 'journal_type', label: 'Type' },
  { key: 'branch_name', label: 'Branch' },
  { key: 'narration', label: 'Narration' },
  { key: 'total_debit', label: 'Debit', type: 'money', align: 'right' },
  { key: 'status', label: 'Status', badge: true },
];

const LINE_COLUMNS = [
  { key: 'line_no', label: '#' },
  { key: 'account', label: 'Account' },
  { key: 'party_name', label: 'Party' },
  { key: 'description', label: 'Description' },
  { key: 'debit', label: 'Debit', type: 'money', align: 'right' },
  { key: 'credit', label: 'Credit', type: 'money', align: 'right' },
];

const JOURNAL_TYPES = [
  { value: 'Receipt', label: 'Receipt' },
  { value: 'Payment', label: 'Payment' },
  { value: 'Journal', label: 'Journal' },
  { value: 'Contra', label: 'Contra' },
];

const SOURCE_TYPES = [
  { value: 'Savings', label: 'Savings' },
  { value: 'DPS', label: 'DPS' },
  { value: 'FDR', label: 'FDR' },
  { value: 'Loan', label: 'Loan' },
  { value: 'Member Accounts', label: 'Member Accounts' },
  { value: 'Manual', label: 'Manual' },
];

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

export default function Journals() {
  const toast = useToast();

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
  const [options, setOptions] = useState({
    branches: [],
    years: [],
    periods: [],
    accounts: [],
    parties: [],
  });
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

  const updateLine = (key, field, value) => {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, [field]: value } : line)),
    );
  };

  const removeLine = (key) => {
    setLines((current) => current.filter((line) => line.key !== key));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setFormError('');

    const required = [
      ['branch_id', 'Branch'],
      ['financial_year_id', 'Financial year'],
      ['accounting_period_id', 'Accounting period'],
      ['journal_no', 'Journal no'],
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

  return (
    <section className="page">
      <PageCard>
        <PageCardHeader
          title="Journals"
          subtitle="Double-entry vouchers posted to the ledger"
          actions={
            <Button size="sm" onClick={openCreate}>
              + New journal
            </Button>
          }
        />

        <PageCardBody padded={false}>

          {error && (
            <div className="page-alert">
              <div className="alert alert-danger">{error}</div>
            </div>
          )}
          {detailError && (
            <div className="page-alert">
              <div className="alert alert-danger">{detailError}</div>
            </div>
          )}

          <DataTable
            columns={LIST_COLUMNS}
            rows={rows}
            loading={loading}
            emptyText="No journal entries found"
            searchPlaceholder="Search journal no or narration..."
            exportFileName="journals"
            onRowClick={openDetail}
          />
        </PageCardBody>
      </PageCard>

      {detail && (
        <Modal
          title={detail.journal_no}
          label="Journal details"
          size="lg"
          onClose={() => setDetail(null)}
          footer={
            <Button variant="secondary" onClick={() => setDetail(null)}>
              Close
            </Button>
          }
        >
          <dl className="detail-grid">
            <div>
              <dt>Date</dt>
              <dd>{formatDate(detail.journal_date)}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{detail.journal_type}</dd>
            </div>
            <div>
              <dt>Branch</dt>
              <dd>{detail.branch_name || '—'}</dd>
            </div>
            <div>
              <dt>Period</dt>
              <dd>{detail.period_name || '—'}</dd>
            </div>
            <div className="detail-wide">
              <dt>Narration</dt>
              <dd>{detail.narration}</dd>
            </div>
          </dl>

          <DataTable
            columns={LINE_COLUMNS}
            rows={lineRows}
            emptyText="This entry has no lines"
            searchable={false}
            exportable={false}
            paginate={false}
            footer={
              <tr>
                <td colSpan={4}>Total</td>
                <td className="align-right">{formatMoney(detail.total_debit)}</td>
                <td className="align-right">{formatMoney(detail.total_credit)}</td>
              </tr>
            }
          />
        </Modal>
      )}

      {creating && (
        <Modal
          title="New journal entry"
          label="New journal entry"
          size="lg"
          onClose={closeCreate}
          onSubmit={handleCreate}
          footer={
            <>
              <Button variant="secondary" onClick={closeCreate}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving || !balanced}>
                {saving ? 'Posting...' : 'Post entry'}
              </Button>
            </>
          }
        >
          {formError && <div className="alert alert-danger">{formError}</div>}
          {optionsError && <div className="alert alert-danger">{optionsError}</div>}

          <div className="form-grid">
            <Dropdown
              label="Branch"
              required
              value={form.branch_id}
              options={options.branches}
              onChange={(event) => setForm((current) => ({ ...current, branch_id: event.target.value }))}
            />
            <Input
              label="Journal No"
              required
              value={form.journal_no}
              placeholder="JV-2026-0002"
              onChange={(event) =>
                setForm((current) => ({ ...current, journal_no: event.target.value }))
              }
            />
            <Input
              label="Date"
              type="date"
              required
              value={form.journal_date}
              onChange={(event) =>
                setForm((current) => ({ ...current, journal_date: event.target.value }))
              }
            />
            <Dropdown
              label="Journal Type"
              required
              value={form.journal_type}
              options={JOURNAL_TYPES}
              onChange={(event) =>
                setForm((current) => ({ ...current, journal_type: event.target.value }))
              }
            />
            <Dropdown
              label="Financial Year"
              required
              value={form.financial_year_id}
              options={options.years}
              onChange={(event) =>
                setForm((current) => ({ ...current, financial_year_id: event.target.value }))
              }
            />
            <Dropdown
              label="Accounting Period"
              required
              value={form.accounting_period_id}
              options={options.periods}
              onChange={(event) =>
                setForm((current) => ({ ...current, accounting_period_id: event.target.value }))
              }
            />
            <Dropdown
              label="Source"
              required
              value={form.source_type}
              options={SOURCE_TYPES}
              onChange={(event) =>
                setForm((current) => ({ ...current, source_type: event.target.value }))
              }
            />
            <Input
              label="Narration"
              required
              wide
              value={form.narration}
              placeholder="What is this voucher for?"
              onChange={(event) =>
                setForm((current) => ({ ...current, narration: event.target.value }))
              }
            />
          </div>

          <div className="journal-lines">
            <div className="journal-line journal-line-head">
              <span>Account</span>
              <span>Party</span>
              <span>Description</span>
              <span>Debit</span>
              <span>Credit</span>
              <span />
            </div>

            {lines.map((line) => (
              <div className="journal-line" key={line.key}>
                <Dropdown
                  value={line.account_id}
                  placeholder="Account"
                  options={options.accounts}
                  onChange={(event) => updateLine(line.key, 'account_id', event.target.value)}
                />
                <Dropdown
                  value={line.party_id}
                  placeholder="Party"
                  options={options.parties}
                  onChange={(event) => updateLine(line.key, 'party_id', event.target.value)}
                />
                <Input
                  value={line.description}
                  placeholder="Description"
                  onChange={(event) => updateLine(line.key, 'description', event.target.value)}
                />
                <Input
                  type="number"
                  step="any"
                  min="0"
                  value={line.debit}
                  placeholder="0.00"
                  onChange={(event) => updateLine(line.key, 'debit', event.target.value)}
                />
                <Input
                  type="number"
                  step="any"
                  min="0"
                  value={line.credit}
                  placeholder="0.00"
                  onChange={(event) => updateLine(line.key, 'credit', event.target.value)}
                />
                <button
                  type="button"
                  className="line-remove"
                  aria-label="Remove line"
                  disabled={lines.length <= 2}
                  onClick={() => removeLine(line.key)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="journal-totals">
            <span>
              Debit: <strong>{formatMoney(totals.debit)}</strong>
            </span>
            <span>
              Credit: <strong>{formatMoney(totals.credit)}</strong>
            </span>
            <span className={balanced ? 'badge badge-success' : 'badge badge-danger'}>
              {balanced ? 'Balanced' : 'Not balanced'}
            </span>
            <Button variant="secondary" size="sm" onClick={() => setLines((current) => [...current, createLine()])}>
              + Add line
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
}
