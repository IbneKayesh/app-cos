import { env } from '../config/env.js';
import { ApiError } from '../utils/http.js';
import { insertJournal, roundMoney } from '../utils/journal.js';
import { assertValidDate, validateDateRange } from '../utils/dates.js';
import {
  ledgerParty,
  loadCashAccount,
  loadLedgerByCode,
  resolveClosureType,
} from '../utils/closing.js';
import { loadSavingsAccount } from '../utils/savings.js';

/** Executes a savings account closing inside an existing transaction. */
export async function executeSavingsClose(client, body) {
  const { id, cash_account_id, narration } = body;
  if (!id) throw new ApiError(400, 'id is required');
  const closingDate = assertValidDate(
    body.closing_date || new Date().toISOString().slice(0, 10),
    'closing_date',
  );

  const accountResult = await client.query(
    `SELECT * FROM c_savings_accounts WHERE id = $1 FOR UPDATE`,
    [id],
  );
  const account = accountResult.rows[0];
  if (!account) throw new ApiError(404, 'Savings account not found');
  if (!['Active', 'Inactive'].includes(account.status)) {
    throw new ApiError(400, `A ${String(account.status).toLowerCase()} savings account cannot be closed`);
  }
  validateDateRange(account.opening_date, closingDate, {
    startLabel: 'opening_date',
    endLabel: 'closing_date',
  });
  if (!account.chart_of_accounts_id) {
    throw new ApiError(400, 'Savings account has no ledger account');
  }

  const movement = await client.query(
    `SELECT COALESCE(sum(credit - debit), 0) AS net
       FROM d_journal_lines
      WHERE account_id = $1 AND party_id = $2`,
    [account.chart_of_accounts_id, account.sub_ledger_id],
  );
  const payout = roundMoney(Number(account.opening_deposit) + Number(movement.rows[0].net));
  if (payout < 0) {
    throw new ApiError(400, 'Account balance is negative; close cannot pay out');
  }
  if (payout > 0 && !account.sub_ledger_id) {
    throw new ApiError(400, 'Savings account has no sub-ledger party');
  }

  let journalId = null;
  if (payout > 0) {
    const cash = await loadCashAccount(client, cash_account_id);
    const cashPartyId = await ledgerParty(client, cash, {
      branchId: account.branch_id,
      societyId: account.society_id,
      date: closingDate,
      sourceType: 'Cash',
    });
    const text = narration || `Savings account closing — ${account.savings_account_no}`;
    const entry = await insertJournal(client, {
      societyId: account.society_id,
      branchId: account.branch_id,
      date: closingDate,
      journalType: 'Payment',
      sourceType: 'Savings',
      sourceId: account.id,
      narration: text,
      prefix: 'SAV',
      userId: body.user_id,
      lines: [
        {
          account_id: account.chart_of_accounts_id,
          party_id: account.sub_ledger_id,
          description: text,
          debit: payout,
        },
        {
          account_id: cash.id,
          party_id: cashPartyId,
          description: text,
          credit: payout,
        },
      ],
    });
    journalId = entry.id;
  }

  await client.query(
    `UPDATE c_savings_accounts
        SET status = 'Closed', closing_date = $1,
            updated_by = $2, updated_at = now()
      WHERE id = $3`,
    [closingDate, body.user_id || env.systemUserId, id],
  );
  return {
    payout,
    journalId,
    memberId: account.member_id,
    accountNo: account.savings_account_no,
  };
}

/** Executes a DPS account closing (mature or premature) inside a transaction. */
export async function executeDpsClose(client, body) {
  const { id, cash_account_id, narration } = body;
  if (!id) throw new ApiError(400, 'id is required');
  const closingDate = assertValidDate(
    body.closing_date || new Date().toISOString().slice(0, 10),
    'closing_date',
  );

  const accountResult = await client.query(
    `SELECT * FROM c_dps_accounts WHERE id = $1 FOR UPDATE`,
    [id],
  );
  const account = accountResult.rows[0];
  if (!account) throw new ApiError(404, 'DPS account not found');
  if (!['Active', 'Pending', 'Inactive'].includes(account.status)) {
    throw new ApiError(400, `A ${String(account.status).toLowerCase()} DPS account cannot be closed`);
  }
  validateDateRange(account.start_date, closingDate, {
    startLabel: 'start_date',
    endLabel: 'closing_date',
  });
  const closureType = resolveClosureType(body.closure_type, closingDate, account.maturity_date);
  const mature = closureType === 'Mature';
  if (!account.chart_of_accounts_id) {
    throw new ApiError(400, 'DPS account has no ledger account');
  }

  const paidResult = await client.query(
    `SELECT COALESCE(sum(paid_amount), 0) AS paid
       FROM e_dps_schedules
      WHERE dps_account_id = $1`,
    [id],
  );
  const deposits = roundMoney(paidResult.rows[0].paid);
  const maturityValue = roundMoney(
    Number(account.closing_maturity_amount) || Number(account.expected_maturity_amount) || deposits,
  );
  const payout = mature ? Math.max(deposits, maturityValue) : deposits;
  const profit = roundMoney(Math.max(0, payout - deposits));

  if (deposits > 0 && !account.sub_ledger_id) {
    throw new ApiError(400, 'DPS account has no sub-ledger party');
  }
  if (!account.savings_id) {
    throw new ApiError(400, 'DPS account has no linked savings account');
  }

  let journalId = null;
  if (payout > 0) {
    const savings = await loadSavingsAccount(client, account.savings_id);
    const text =
      narration ||
      `DPS ${mature ? 'maturity' : 'premature'} closing — ${account.dps_account_no}`;
    const lines = [];
    if (deposits > 0) {
      lines.push({
        account_id: account.chart_of_accounts_id,
        party_id: account.sub_ledger_id,
        description: text,
        debit: deposits,
      });
    }
    if (profit > 0) {
      const income = await loadLedgerByCode(client, account.society_id, '4020', 'DPS Profit Income');
      const incomePartyId = await ledgerParty(client, income, {
        branchId: account.branch_id,
        societyId: account.society_id,
        date: closingDate,
      });
      lines.push({
        account_id: income.id,
        party_id: incomePartyId,
        description: text,
        debit: profit,
      });
    }
    lines.push({
      account_id: savings.ledger_account_id,
      party_id: savings.party_id,
      description: text,
      credit: payout,
    });
    const entry = await insertJournal(client, {
      societyId: account.society_id,
      branchId: account.branch_id,
      date: closingDate,
      journalType: 'Contra',
      sourceType: 'DPS',
      sourceId: account.id,
      narration: text,
      prefix: 'DPS',
      userId: body.user_id,
      lines,
    });
    journalId = entry.id;
  }

  await client.query(
    `UPDATE c_dps_accounts
        SET status = $1, closing_maturity_amount = $2,
            updated_by = $3, updated_at = now()
      WHERE id = $4`,
    [mature ? 'Matured' : 'Closed', payout, body.user_id || env.systemUserId, id],
  );
  return {
    closureType,
    payout,
    profit,
    deposits,
    journalId,
    memberId: account.member_id,
    accountNo: account.dps_account_no,
  };
}

/** Executes an FDR account closing (mature or premature) inside a transaction. */
export async function executeFdrClose(client, body) {
  const { id, cash_account_id, narration } = body;
  if (!id) throw new ApiError(400, 'id is required');
  const closingDate = assertValidDate(
    body.closing_date || new Date().toISOString().slice(0, 10),
    'closing_date',
  );

  const accountResult = await client.query(
    `SELECT * FROM c_fdr_accounts WHERE id = $1 FOR UPDATE`,
    [id],
  );
  const account = accountResult.rows[0];
  if (!account) throw new ApiError(404, 'FDR account not found');
  if (!['Active', 'Pending', 'Inactive'].includes(account.status)) {
    throw new ApiError(400, `A ${String(account.status).toLowerCase()} FDR account cannot be closed`);
  }
  validateDateRange(account.start_date, closingDate, {
    startLabel: 'start_date',
    endLabel: 'closing_date',
  });
  const closureType = resolveClosureType(body.closure_type, closingDate, account.maturity_date);
  const mature = closureType === 'Mature';
  if (!account.chart_of_accounts_id) {
    throw new ApiError(400, 'FDR account has no ledger account');
  }

  const principal = roundMoney(account.principal_amount);
  const maturityValue = roundMoney(
    Number(account.closing_maturity_amount) ||
      Number(account.expected_maturity_amount) ||
      principal,
  );
  const rawPayout = mature ? Math.max(principal, maturityValue) : principal;
  const penalty = mature
    ? 0
    : roundMoney(Math.min(rawPayout, Math.max(0, Number(body.penalty_amount || 0))));
  const payout = roundMoney(rawPayout - penalty);
  const profit = roundMoney(Math.max(0, rawPayout - principal));
  if (!account.sub_ledger_id) {
    throw new ApiError(400, 'FDR account has no sub-ledger party');
  }
  if (!account.savings_id) {
    throw new ApiError(400, 'FDR account has no linked savings account');
  }

  const savings = await loadSavingsAccount(client, account.savings_id);
  const text =
    narration ||
    `FDR ${mature ? 'maturity' : 'premature'} closing — ${account.fdr_account_no}`;
  const lines = [
    {
      account_id: account.chart_of_accounts_id,
      party_id: account.sub_ledger_id,
      description: text,
      debit: principal,
    },
  ];
  if (profit > 0 || penalty > 0) {
    const income = await loadLedgerByCode(client, account.society_id, '4030', 'FDR Profit Income');
    const incomePartyId = await ledgerParty(client, income, {
      branchId: account.branch_id,
      societyId: account.society_id,
      date: closingDate,
    });
    if (profit > 0) {
      lines.push({
        account_id: income.id,
        party_id: incomePartyId,
        description: text,
        debit: profit,
      });
    }
    if (penalty > 0) {
      lines.push({
        account_id: income.id,
        party_id: incomePartyId,
        description: `Premature closing penalty — ${account.fdr_account_no}`,
        credit: penalty,
      });
    }
  }
  lines.push({
    account_id: savings.ledger_account_id,
    party_id: savings.party_id,
    description: text,
    credit: payout,
  });

  const entry = await insertJournal(client, {
    societyId: account.society_id,
    branchId: account.branch_id,
    date: closingDate,
    journalType: 'Contra',
    sourceType: 'FDR',
    sourceId: account.id,
    narration: text,
    prefix: 'FDR',
    userId: body.user_id,
    lines,
  });

  await client.query(
    `UPDATE c_fdr_accounts
        SET status = $1, closing_maturity_amount = $2,
            updated_by = $3, updated_at = now()
      WHERE id = $4`,
    [mature ? 'Matured' : 'Closed', payout, body.user_id || env.systemUserId, id],
  );
  return {
    closureType,
    payout,
    profit,
    penalty,
    principal,
    journalId: entry.id,
    memberId: account.member_id,
    accountNo: account.fdr_account_no,
  };
}
