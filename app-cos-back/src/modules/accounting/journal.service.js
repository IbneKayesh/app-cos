'use strict';

const { nextNumber } = require('../numbering/number-sequence.service');
const { unprocessable } = require('../../utils/errors');

const JOURNAL_TYPES = ['receipt', 'payment', 'journal', 'contra'];

function toAmount(value) {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n) || n < 0) throw unprocessable('Amounts must be zero or positive');
  return Number(n.toFixed(4));
}

async function findOpenPeriod(client, societyId, journalDate) {
  const { rows } = await client.query(
    `SELECT p.id, p.financial_year_id, p.status, p.period_name
       FROM accounting_periods p
      WHERE p.society_id = $1 AND $2::date BETWEEN p.start_date AND p.end_date
      ORDER BY p.start_date DESC
      LIMIT 1`,
    [societyId, journalDate]
  );
  const period = rows[0];
  if (!period) throw unprocessable(`No accounting period covers ${journalDate}`);
  if (period.status !== 'open') throw unprocessable(`Accounting period ${period.period_name} is closed`);
  return period;
}

/**
 * Writes a balanced journal entry. Callers must pass the transaction client:
 * a journal that commits without its source record is worse than no journal.
 */
async function postJournal(client, {
  societyId,
  branchId,
  userId,
  journalDate,
  journalType = 'journal',
  sourceType,
  sourceId = null,
  narration,
  lines,
}) {
  if (!client) throw new Error('postJournal requires a transaction client');
  if (!JOURNAL_TYPES.includes(journalType)) {
    throw unprocessable(`journalType must be one of ${JOURNAL_TYPES.join(', ')}`);
  }
  if (!Array.isArray(lines) || lines.length < 2) {
    throw unprocessable('A journal entry needs at least two lines');
  }

  journalDate = journalDate || new Date().toISOString().slice(0, 10);
  sourceType = sourceType || 'manual';

  const prepared = lines.map((line, index) => ({
    accountId: line.accountId,
    memberId: line.memberId || null,
    description: line.description || narration || '',
    debit: toAmount(line.debit),
    credit: toAmount(line.credit),
    lineNo: index + 1,
  }));

  for (const line of prepared) {
    if (!line.accountId) throw unprocessable('Every journal line needs an account');
    if (line.debit > 0 && line.credit > 0) throw unprocessable('A line cannot be debit and credit');
    if (line.debit === 0 && line.credit === 0) throw unprocessable('A line needs a debit or a credit');
  }

  const totalDebit = prepared.reduce((sum, line) => sum + line.debit, 0);
  const totalCredit = prepared.reduce((sum, line) => sum + line.credit, 0);
  if (Number(totalDebit.toFixed(4)) !== Number(totalCredit.toFixed(4))) {
    throw unprocessable(`Unbalanced journal: debit ${totalDebit} vs credit ${totalCredit}`);
  }

  const period = await findOpenPeriod(client, societyId, journalDate);
  const journalNo = await nextNumber(client, {
    societyId,
    documentType: 'JOURNAL',
    financialYearId: period.financial_year_id,
  });

  const { rows: entries } = await client.query(
    `INSERT INTO journal_entries (society_id, branch_id, financial_year_id, accounting_period_id, journal_no,
       journal_date, journal_type, source_type, source_id, narration, total_debit, total_credit, status,
       created_by, posted_by, posted_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'posted',$13,$13,now())
     RETURNING id, journal_no, total_debit, total_credit`,
    [
      societyId, branchId, period.financial_year_id, period.id, journalNo, journalDate, journalType,
      sourceType, sourceId, narration || '', totalDebit, totalCredit, userId,
    ]
  );
  const entry = entries[0];

  for (const line of prepared) {
    await client.query(
      `INSERT INTO journal_lines (society_id, branch_id, journal_entry_id, account_id, member_id,
         description, debit, credit, line_no)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        societyId, branchId, entry.id, line.accountId, line.memberId, line.description,
        line.debit, line.credit, line.lineNo,
      ]
    );
  }

  return entry;
}

/** Resolves the ledger id for an account code, failing loudly if it is missing. */
async function ledgerId(client, societyId, accountCode) {
  const { rows } = await client.query(
    'SELECT id FROM chart_of_accounts WHERE society_id = $1 AND account_code = $2 LIMIT 1',
    [societyId, accountCode]
  );
  if (!rows.length) throw unprocessable(`Ledger account ${accountCode} is not configured`);
  return rows[0].id;
}

module.exports = { postJournal, ledgerId, findOpenPeriod, JOURNAL_TYPES };
