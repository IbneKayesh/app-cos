import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import {
  findOrCreateParty,
  insertJournal,
  toAmount,
  today,
} from '../utils/journal.js';

export const transactionsRoutes = Router();

const ACCOUNT_SOURCES = {
  savings: {
    label: 'Savings',
    table: 'c_savings_accounts',
    accountColumn: 'savings_account_no',
    chartColumn: 't.chart_of_accounts_id',
    sourceType: 'Savings',
    prefix: 'SAV',
  },
  dps: {
    label: 'DPS',
    table: 'c_dps_accounts',
    accountColumn: 'dps_account_no',
    chartColumn: 't.chart_of_accounts_id',
    sourceType: 'DPS',
    prefix: 'DPS',
  },
  fdr: {
    label: 'FDR',
    table: 'c_fdr_accounts',
    accountColumn: 'fdr_account_no',
    chartColumn: 't.chart_of_accounts_id',
    sourceType: 'FDR',
    prefix: 'FDR',
  },
};

const TRANSFER_SOURCES = {
  ...ACCOUNT_SOURCES,
  loan: {
    label: 'Loan',
    table: 'c_loan_accounts',
    accountColumn: 'loan_account_no',
    chartColumn: 'pr.chart_of_accounts_id',
    sourceType: 'Loan',
    prefix: 'LN',
  },
};

/** Loads one product account with its member and sub-ledger party. */
async function loadProductAccount(type, id) {
  const source = TRANSFER_SOURCES[type];
  if (!source) throw new ApiError(400, `Unknown account type: ${type}`);

  const result = await query(
    `SELECT t.id, t.society_id, t.branch_id, t.status AS account_status,
            ${source.chartColumn} AS ledger_account_id,
            t.sub_ledger_id AS party_id,
            t.${source.accountColumn} AS account_no,
            m.name_en AS member_name
       FROM ${source.table} t
       JOIN c_members m ON m.id = t.member_id
       LEFT JOIN a_products pr ON pr.id = t.product_id
      WHERE t.id = $1`,
    [id],
  );
  const account = result.rows[0];
  if (!account) throw new ApiError(404, `${source.label} account not found`);

    if (!account.party_id) {
    throw new ApiError(
      400,
      `${source.label} account ${account.account_no} has no sub-ledger party. Set one first.`,
    );
  }
  return { ...account, type, source };
}

async function loadCashAccount(id) {
  const result = await query(
    `SELECT id, name_en, account_code FROM a_chart_of_accounts WHERE id = $1`,
    [id],
  );
  if (!result.rows[0]) throw new ApiError(404, 'Cash/bank ledger not found');
  return result.rows[0];
}

/** Shared handler for savings, DPS and FDR collection/withdrawal entries. */
function transactionHandler(kind) {
  const source = ACCOUNT_SOURCES[kind];

  return asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const type = String(body.transaction_type || '').toLowerCase();
    if (!['collection', 'withdrawal'].includes(type)) {
      throw new ApiError(400, 'transaction_type must be Collection or Withdrawal');
    }
    if (!body.account_id) throw new ApiError(400, 'account_id is required');
    if (!body.cash_account_id) throw new ApiError(400, 'cash_account_id is required');

    const amount = toAmount(body.amount);
    const date = body.date || today();

    const account = await loadProductAccount(kind, body.account_id);
    const cash = await loadCashAccount(body.cash_account_id);
    const societyId = account.society_id || env.defaultSocietyId;

    const entryId = await withTransaction(async (client) => {
      const partyId =
        account.party_id ||
        (await findOrCreateParty(client, {
          name: account.member_name,
          branchId: account.branch_id,
          societyId,
          date,
          accountId: account.ledger_account_id,
        }));

      // Cash/bank lines keep their own sub-ledger party so the member party
      // shows only its own account movement.
      const cashPartyId = await findOrCreateParty(client, {
        name: cash.name_en,
        branchId: account.branch_id,
        societyId,
        date,
        sourceType: 'Cash',
        accountId: cash.id,
      });

      const narration =
        body.narration ||
        `${source.label} ${type} — ${account.member_name ?? 'member'}`;
      const isCollection = type === 'collection';
      const accountLine = isCollection
        ? { account_id: account.ledger_account_id, party_id: partyId, description: narration, credit: amount }
        : { account_id: account.ledger_account_id, party_id: partyId, description: narration, debit: amount };
      const cashLine = isCollection
        ? { account_id: cash.id, party_id: cashPartyId, description: narration, debit: amount }
        : { account_id: cash.id, party_id: cashPartyId, description: narration, credit: amount };

      const entry = await insertJournal(client, {
        societyId,
        branchId: account.branch_id,
        date,
        journalType: isCollection ? 'Receipt' : 'Payment',
        sourceType: source.sourceType,
        sourceId: account.id,
        narration,
        prefix: source.prefix,
        lines: [accountLine, cashLine],
      });
      return entry.id;
    });

    const result = await query(
      `SELECT j.*, b.name_en AS branch_name
         FROM b_journal_entries j
         LEFT JOIN a_branches b ON b.id = j.branch_id
        WHERE j.id = $1`,
      [entryId],
    );

    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  });
}

transactionsRoutes.post('/savings', transactionHandler('savings'));
transactionsRoutes.post('/dps', transactionHandler('dps'));
transactionsRoutes.post('/fdr', transactionHandler('fdr'));

/** Move money between Savings, DPS, FDR or Loan accounts. */
transactionsRoutes.post(
  '/transfer',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const fromType = String(body.from_type || '').toLowerCase();
    const toType = String(body.to_type || '').toLowerCase();

    if (!body.from_account_id || !body.to_account_id) {
      throw new ApiError(400, 'from_account_id and to_account_id are required');
    }
    if (fromType === toType && body.from_account_id === body.to_account_id) {
      throw new ApiError(400, 'Choose two different accounts');
    }

    const amount = toAmount(body.amount);
    const date = body.date || today();
    const from = await loadProductAccount(fromType, body.from_account_id);
    const to = await loadProductAccount(toType, body.to_account_id);
    const societyId = from.society_id || env.defaultSocietyId;

    const entryId = await withTransaction(async (client) => {
      const narration =
        body.narration ||
        `Transfer ${from.source.label} → ${to.source.label} — ${to.member_name}`;

      const entry = await insertJournal(client, {
        societyId,
        branchId: from.branch_id,
        date,
        journalType: 'Contra',
        sourceType: 'Transfer',
        narration,
        prefix: 'TRF',
        lines: [
          {
            account_id: to.ledger_account_id,
            party_id: to.party_id,
            description: `${narration} (to)`,
            debit: amount,
          },
          {
            account_id: from.ledger_account_id,
            party_id: from.party_id,
            description: `${narration} (from)`,
            credit: amount,
          },
        ],
      });
      return entry.id;
    });

    const result = await query(
      `SELECT j.*, b.name_en AS branch_name
         FROM b_journal_entries j
         LEFT JOIN a_branches b ON b.id = j.branch_id
        WHERE j.id = $1`,
      [entryId],
    );
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

/** Transfer between two members' savings accounts. */
transactionsRoutes.post(
  '/member-transfer',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.from_savings_account_id || !body.to_savings_account_id) {
      throw new ApiError(400, 'Both savings accounts are required');
    }
    if (body.from_savings_account_id === body.to_savings_account_id) {
      throw new ApiError(400, 'Choose two different savings accounts');
    }

    const amount = toAmount(body.amount);
    const date = body.date || today();
    const from = await loadProductAccount('savings', body.from_savings_account_id);
    const to = await loadProductAccount('savings', body.to_savings_account_id);
    if (from.society_id !== to.society_id) {
      throw new ApiError(400, 'Both savings accounts must belong to the same society');
    }
    if (from.branch_id !== to.branch_id) {
      throw new ApiError(400, 'Both savings accounts must belong to the same branch');
    }
    if (from.account_status !== 'Active' || to.account_status !== 'Active') {
      throw new ApiError(400, 'Both savings accounts must be Active');
    }
    const societyId = from.society_id || env.defaultSocietyId;

    const entryId = await withTransaction(async (client) => {
      const narration =
        body.narration ||
        `Member transfer — ${from.member_name} to ${to.member_name}`;

      const entry = await insertJournal(client, {
        societyId,
        branchId: from.branch_id,
        date,
        journalType: 'Contra',
        sourceType: 'Member Transfer',
        narration,
        prefix: 'MTF',
        lines: [
          {
            account_id: to.ledger_account_id,
            party_id: to.party_id,
            description: `Received from ${from.member_name}`,
            debit: amount,
          },
          {
            account_id: from.ledger_account_id,
            party_id: from.party_id,
            description: `Paid to ${to.member_name}`,
            credit: amount,
          },
        ],
      });
      return entry.id;
    });

    const result = await query(
      `SELECT j.*, b.name_en AS branch_name
         FROM b_journal_entries j
         LEFT JOIN a_branches b ON b.id = j.branch_id
        WHERE j.id = $1`,
      [entryId],
    );
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

/** Post an expense against an expense category (ledger + sub-ledger party). */
transactionsRoutes.post(
  '/expense',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.expense_category_id) throw new ApiError(400, 'expense_category_id is required');
    if (!body.cash_account_id) throw new ApiError(400, 'cash_account_id is required');

    const amount = toAmount(body.amount);
    const date = body.date || today();

    const categoryResult = await query(
      `SELECT id, society_id, account_id, party_id, name_en
         FROM a_expense_categories WHERE id = $1`,
      [body.expense_category_id],
    );
    const category = categoryResult.rows[0];
    if (!category) throw new ApiError(404, 'Expense category not found');
    if (!category.party_id) {
      throw new ApiError(400, 'The expense category has no sub-ledger party');
    }

    const cash = await loadCashAccount(body.cash_account_id);
    const societyId = category.society_id || env.defaultSocietyId;
    const branchId = body.branch_id || null;

    if (!branchId) {
      throw new ApiError(400, 'branch_id is required');
    }

    const entryId = await withTransaction(async (client) => {
      const narration = body.narration || `Expense — ${category.name_en}`;
      const cashPartyId = await findOrCreateParty(client, {
        name: cash.name_en,
        branchId,
        societyId,
        date,
        sourceType: 'Cash',
        accountId: cash.id,
      });

      const entry = await insertJournal(client, {
        societyId,
        branchId,
        date,
        journalType: 'Payment',
        sourceType: 'Expense',
        sourceId: category.id,
        narration,
        prefix: 'EXP',
        lines: [
          {
            account_id: category.account_id,
            party_id: category.party_id,
            description: narration,
            debit: amount,
          },
          {
            account_id: cash.id,
            party_id: cashPartyId,
            description: `Paid from ${cash.name_en}`,
            credit: amount,
          },
        ],
      });
      return entry.id;
    });

    const result = await query(
      `SELECT j.*, b.name_en AS branch_name
         FROM b_journal_entries j
         LEFT JOIN a_branches b ON b.id = j.branch_id
        WHERE j.id = $1`,
      [entryId],
    );
    res.status(201).json({
      data: result.rows[0],
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);
