import { env } from '../config/env.js';
import { ApiError } from './http.js';
import { findPeriodForDate } from './dates.js';
import { nextNumber } from './numbers.js';

/** Rounds a positive amount to 4 decimals, rejecting zero/negative input. */
export function toAmount(value, label = 'Amount') {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ApiError(400, `${label} must be a positive number`);
  }
  return Math.round(amount * 10000) / 10000;
}

export function roundMoney(value) {
  return Math.round(Number(value ?? 0) * 10000) / 10000;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export { findPeriodForDate };

/** Returns the party (sub-ledger) id for a name, creating it when missing. */
export async function findOrCreateParty(
  client,
  {
    name,
    branchId,
    societyId,
    date,
    sourceType = 'Member Accounts',
    accountId = null,
    chartOfAccountsId = accountId,
  },
) {
  const existing = await client.query(
    `SELECT id, account_id, chart_of_accounts_id FROM c_parties
      WHERE party_name = $1 AND branch_id = $2
      ORDER BY created_at`,
    [name, branchId],
  );

  if (existing.rows[0]) {
    const party = existing.rows[0];
    if (accountId && (!party.account_id || !party.chart_of_accounts_id)) {
      await client.query(
        `UPDATE c_parties
            SET account_id = COALESCE(account_id, $1),
                chart_of_accounts_id = COALESCE(chart_of_accounts_id, $2),
                updated_at = now()
          WHERE id = $3`,
        [accountId, chartOfAccountsId, party.id],
      );
    }
    return party.id;
  }

  const created = await client.query(
    `INSERT INTO c_parties
       (society_id, branch_id, chart_of_accounts_id, account_id, source_type,
        party_name, party_date, party_address, status, created_by, updated_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Active',$9,$9)
     RETURNING id`,
    [
      societyId || env.defaultSocietyId,
      branchId,
      chartOfAccountsId,
      accountId,
      sourceType,
      name,
      date,
      'Sub-ledger',
      env.systemUserId,
    ],
  );
  return created.rows[0].id;
}

/**
 * Inserts a balanced journal entry and its lines inside an existing
 * transaction client. Lines: [{ account_id, party_id, description, debit, credit }].
 */
export async function insertJournal(
  client,
  {
    societyId,
    branchId,
    date,
    journalType,
    sourceType,
    sourceId = null,
    narration,
    prefix = 'JV',
    lines,
    userId,
    status = 'Active',
    financialYearId = null,
    periodId = null,
    journalNo: providedJournalNo = null,
    approvedBy = null,
  },
) {
  const targetSocietyId = societyId || env.defaultSocietyId;
  const period = await findPeriodForDate(client, date, {
    societyId: targetSocietyId,
  });
  if (financialYearId && financialYearId !== period.financialYearId) {
    throw new ApiError(
      400,
      `Journal date ${date} is not in the selected financial year`,
    );
  }
  if (periodId && periodId !== period.periodId) {
    throw new ApiError(
      400,
      `Journal date ${date} is not in the selected accounting period`,
    );
  }
  const actor = userId || env.systemUserId;

  const prepared = lines.map((line, index) => {
    if (!line.account_id) throw new ApiError(400, `Line ${index + 1} needs an account`);
    if (!line.party_id) throw new ApiError(400, `Line ${index + 1} needs a party`);
    if (!line.description) throw new ApiError(400, `Line ${index + 1} needs a description`);

    const debit = roundMoney(line.debit ?? 0);
    const credit = roundMoney(line.credit ?? 0);
    if ((debit > 0 && credit > 0) || (debit === 0 && credit === 0)) {
      throw new ApiError(
        400,
        `Line ${index + 1} must have either a debit or a credit amount`,
      );
    }

    return {
      account_id: line.account_id,
      party_id: line.party_id,
      description: line.description,
      debit,
      credit,
      line_no: line.line_no ?? index + 1,
    };
  });

  const totalDebit = roundMoney(prepared.reduce((sum, line) => sum + line.debit, 0));
  const totalCredit = roundMoney(prepared.reduce((sum, line) => sum + line.credit, 0));

  if (Math.abs(totalDebit - totalCredit) > 0.0001) {
    throw new ApiError(
      400,
      `Journal is not balanced: debit ${totalDebit} vs credit ${totalCredit}`,
    );
  }

  const journalNo =
    providedJournalNo ||
    (await nextNumber(client, {
      table: 'd_journal_entries',
      column: 'journal_no',
      prefix,
      pad: 4,
      societyId,
      date,
      filterColumn: 'journal_date',
      filterValue: date,
      includeDate: true,
    }));

  const entry = await client.query(
    `INSERT INTO d_journal_entries
       (society_id, branch_id, financial_year_id, accounting_period_id,
        journal_no, journal_date, journal_type, source_type, source_id,
        narration, total_debit, total_credit, status,
        created_by, updated_by, approved_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$14,$15)
     RETURNING id`,
    [
      societyId || env.defaultSocietyId,
      branchId,
      period.financialYearId,
      period.periodId,
      journalNo,
      date,
      journalType,
      sourceType,
      sourceId,
      narration,
      totalDebit,
      totalCredit,
      status,
      actor,
      approvedBy || actor,
    ],
  );

  const id = entry.rows[0].id;

  for (const line of prepared) {
    await client.query(
      `INSERT INTO d_journal_lines
         (society_id, branch_id, journal_entry_id, account_id, party_id,
          description, debit, credit, line_no, status, created_by, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11)`,
      [
        societyId || env.defaultSocietyId,
        branchId,
        id,
        line.account_id,
        line.party_id,
        line.description,
        line.debit,
        line.credit,
        line.line_no,
        status,
        actor,
      ],
    );
  }

  return { id, journalNo, totalDebit, totalCredit };
}
