import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { validateDateRange } from '../utils/dates.js';

export const reportsRoutes = Router();

/** Builds the shared journal-line WHERE clause for report filters. */
function journalFilters(params, values, alias = {}) {
  const entry = alias.entry || 'j';
  const line = alias.line || 'l';
  const conditions = [`${entry}.status = 'Active'`, `${line}.status = 'Active'`];
  validateDateRange(params.from, params.to, { startLabel: 'from', endLabel: 'to' });

  if (params.from) {
    values.push(params.from);
    conditions.push(`${entry}.journal_date >= $${values.length}`);
  }
  if (params.to) {
    values.push(params.to);
    conditions.push(`${entry}.journal_date <= $${values.length}`);
  }
  values.push(params.society_id);
  conditions.push(`${entry}.society_id = $${values.length}`);
  values.push(params.branch_id);
  conditions.push(`${entry}.branch_id = $${values.length}`);

  return conditions.join(' AND ');
}

const BALANCE_EXPR = `
  CASE WHEN a.normal_balance = 'DEBIT'
       THEN coalesce(sum(l.debit - l.credit), 0)
       ELSE coalesce(sum(l.credit - l.debit), 0)
  END
`;

/** Profit & loss: income and expense account movements, net profit. */
reportsRoutes.post(
  '/profit-loss',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [];
    const where = journalFilters(params, values);

    const result = await query(
      `SELECT a.id, a.account_code, a.name_en, a.account_type, a.normal_balance,
              coalesce(sum(l.debit), 0) AS debit,
              coalesce(sum(l.credit), 0) AS credit,
              ${BALANCE_EXPR} AS balance
         FROM d_journal_lines l
         JOIN d_journal_entries j ON j.id = l.journal_entry_id
         JOIN b_chart_of_accounts a ON a.id = l.account_id
        WHERE ${where}
          AND a.account_type IN ('INCOME', 'EXPENSE')
        GROUP BY a.id, a.account_code, a.name_en, a.account_type, a.normal_balance
        ORDER BY a.account_code`,
      values,
    );

    const rows = result.rows.map((row) => ({ ...row, balance: Number(row.balance) }));
    const income = rows.filter((row) => row.account_type === 'INCOME');
    const expense = rows.filter((row) => row.account_type === 'EXPENSE');
    const total = (list) => list.reduce((sum, row) => sum + row.balance, 0);

    res.json({
      data: {
        income,
        expense,
        totals: {
          income: total(income),
          expense: total(expense),
          netProfit: total(income) - total(expense),
        },
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);

/** Assets or liabilities: account balances for one account type. */
reportsRoutes.post(
  '/balances',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const type = String(params.account_type || '').toUpperCase();

    if (!['ASSET', 'LIABILITY'].includes(type)) {
      throw new ApiError(400, 'account_type must be ASSET or LIABILITY');
    }

    const values = [type];
    const where = journalFilters(params, values);

    const result = await query(
      `SELECT a.id, a.account_code, a.name_en, a.normal_balance,
              coalesce(sum(l.debit), 0) AS debit,
              coalesce(sum(l.credit), 0) AS credit,
              ${BALANCE_EXPR} AS balance
         FROM d_journal_lines l
         JOIN d_journal_entries j ON j.id = l.journal_entry_id
         JOIN b_chart_of_accounts a ON a.id = l.account_id
        WHERE ${where}
          AND a.account_type = $1
        GROUP BY a.id, a.account_code, a.name_en, a.normal_balance
        ORDER BY a.account_code`,
      values,
    );

    const rows = result.rows.map((row) => ({ ...row, balance: Number(row.balance) }));

    res.json({
      data: {
        accountType: type,
        rows,
        total: rows.reduce((sum, row) => sum + row.balance, 0),
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);

/** Ledger: opening balance plus dated lines with a running balance. */
reportsRoutes.post(
  '/ledger',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    if (!params.account_id) throw new ApiError(400, 'account_id is required');

    const accountResult = await query(
      `SELECT id, account_code, name_en, normal_balance
         FROM b_chart_of_accounts WHERE id = $1`,
      [params.account_id],
    );
    const account = accountResult.rows[0];
    if (!account) throw new ApiError(404, 'Account not found');

    let opening = 0;
    if (params.from) {
      const openingValues = [params.account_id, params.from];
      const openingConditions = [
        `j.status = 'Active'`,
        `l.status = 'Active'`,
        `l.account_id = $1`,
        `j.journal_date < $2`,
      ];
      openingValues.push(params.society_id);
      openingConditions.push(`j.society_id = $${openingValues.length}`);
      openingValues.push(params.branch_id);
      openingConditions.push(`j.branch_id = $${openingValues.length}`);
      if (params.party_id) {
        openingValues.push(params.party_id);
        openingConditions.push(`l.party_id = $${openingValues.length}`);
      }

      const openingResult = await query(
        `SELECT coalesce(sum(l.debit - l.credit), 0) AS net
           FROM d_journal_lines l
           JOIN d_journal_entries j ON j.id = l.journal_entry_id
          WHERE ${openingConditions.join(' AND ')}`,
        openingValues,
      );
      const net = Number(openingResult.rows[0]?.net ?? 0);
      opening = account.normal_balance === 'DEBIT' ? net : -net;
    }

    const values = [params.account_id];
    const where = journalFilters(params, values);
    const partyCondition = params.party_id
      ? (values.push(params.party_id), ` AND l.party_id = $${values.length}`)
      : '';

    const result = await query(
      `SELECT j.id AS journal_entry_id, j.journal_date, j.journal_no,
              l.description, l.debit, l.credit, l.line_no,
              pt.party_name
         FROM d_journal_lines l
         JOIN d_journal_entries j ON j.id = l.journal_entry_id
         JOIN c_parties pt ON pt.id = l.party_id
        WHERE ${where}
          AND l.account_id = $1${partyCondition}
        ORDER BY j.journal_date, j.journal_no, l.line_no`,
      values,
    );

    let running = opening;
    const rows = result.rows.map((row) => {
      const debit = Number(row.debit);
      const credit = Number(row.credit);
      running +=
        account.normal_balance === 'DEBIT' ? debit - credit : credit - debit;
      return { ...row, debit, credit, balance: running };
    });

    res.json({
      data: {
        account,
        openingBalance: opening,
        closingBalance: running,
        rows,
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);

/** Party trial balance: every ledger/party pair with its movement and balance. */
reportsRoutes.post(
  '/party-trial-balance',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [];
    const where = journalFilters(params, values);

    const accountCondition = params.account_id
      ? (values.push(params.account_id), ` AND a.id = $${values.length}`)
      : '';

    const result = await query(
      `SELECT a.id AS account_id, a.account_code, a.name_en AS account_name,
              a.account_type, a.normal_balance,
              pt.id AS party_id, pt.party_name,
              coalesce(sum(l.debit), 0) AS debit,
              coalesce(sum(l.credit), 0) AS credit,
              CASE WHEN a.normal_balance = 'DEBIT'
                   THEN coalesce(sum(l.debit - l.credit), 0)
                   ELSE coalesce(sum(l.credit - l.debit), 0)
              END AS balance
         FROM d_journal_lines l
         JOIN d_journal_entries j ON j.id = l.journal_entry_id
         JOIN b_chart_of_accounts a ON a.id = l.account_id
         JOIN c_parties pt ON pt.id = l.party_id
        WHERE ${where}${accountCondition}
        GROUP BY a.id, a.account_code, a.name_en, a.account_type,
                 a.normal_balance, pt.id, pt.party_name
        ORDER BY a.account_code, pt.party_name`,
      values,
    );

    const rows = result.rows.map((row) => ({
      ...row,
      debit: Number(row.debit),
      credit: Number(row.credit),
      balance: Number(row.balance),
    }));

    res.json({
      data: {
        rows,
        totals: {
          debit: rows.reduce((sum, row) => sum + row.debit, 0),
          credit: rows.reduce((sum, row) => sum + row.credit, 0),
        },
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);

/** Member groups: the month-by-month collection and winner for each group. */
reportsRoutes.post(
  '/member-groups',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [];
    const conditions = [];
    validateDateRange(params.from, params.to, { startLabel: 'from', endLabel: 'to' });

    values.push(params.society_id);
    conditions.push(`g.society_id = $${values.length}`);
    values.push(params.branch_id);
    conditions.push(`g.branch_id = $${values.length}`);
    if (params.from) {
      values.push(params.from);
      conditions.push(`d.deposit_date >= $${values.length}`);
    }
    if (params.to) {
      values.push(params.to);
      conditions.push(`d.deposit_date <= $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT g.id AS group_id, g.group_no, g.group_name, g.status,
              g.share_value, g.member_limit,
              g.share_value * g.member_limit AS expected_collection,
              b.name_en AS branch_name,
              d.cycle_month, d.paid_members, d.collected, d.deposit_date,
              w.member_no AS winner_member_no, w.name_en AS winner_name,
              p.amount AS payout, p.payout_date
         FROM h_member_groups g
    LEFT JOIN a_branches b ON b.id = g.branch_id
    LEFT JOIN LATERAL (
              SELECT dep.cycle_month, count(*)::int AS paid_members,
                     sum(dep.amount) AS collected,
                     min(dep.deposit_date) AS deposit_date
                FROM h_member_group_deposits dep
               WHERE dep.group_id = g.id
               GROUP BY dep.cycle_month
            ) d ON true
    LEFT JOIN h_member_group_payouts p
           ON p.group_id = g.id AND p.cycle_month = d.cycle_month
    LEFT JOIN b_members w ON w.id = p.winner_member_id
        ${where}
        ORDER BY g.group_no, d.cycle_month`,
      values,
    );

    const rows = result.rows.map((row) => ({
      ...row,
      share_value: Number(row.share_value),
      expected_collection: Number(row.expected_collection),
      paid_members: row.paid_members === null ? 0 : Number(row.paid_members),
      collected: row.collected === null ? 0 : Number(row.collected),
      payout: row.payout === null ? 0 : Number(row.payout),
    }));

    res.json({
      data: {
        rows,
        totals: {
          collected: rows.reduce((sum, row) => sum + row.collected, 0),
          payout: rows.reduce((sum, row) => sum + row.payout, 0),
        },
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);

/** Sub-ledger: account movement grouped by party. */
reportsRoutes.post(
  '/sub-ledger',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    if (!params.account_id) throw new ApiError(400, 'account_id is required');

    const accountResult = await query(
      `SELECT id, account_code, name_en, normal_balance
         FROM b_chart_of_accounts WHERE id = $1`,
      [params.account_id],
    );
    const account = accountResult.rows[0];
    if (!account) throw new ApiError(404, 'Account not found');

    const values = [params.account_id];
    const where = journalFilters(params, values);
    const partyCondition = params.party_id
      ? (values.push(params.party_id), ` AND l.party_id = $${values.length}`)
      : '';

    const result = await query(
      `SELECT pt.id AS party_id, pt.party_name,
              coalesce(sum(l.debit), 0) AS debit,
              coalesce(sum(l.credit), 0) AS credit,
              CASE WHEN $${values.length + 1} = 'DEBIT'
                   THEN coalesce(sum(l.debit - l.credit), 0)
                   ELSE coalesce(sum(l.credit - l.debit), 0)
              END AS balance
         FROM d_journal_lines l
         JOIN d_journal_entries j ON j.id = l.journal_entry_id
         JOIN c_parties pt ON pt.id = l.party_id
        WHERE ${where}
          AND l.account_id = $1${partyCondition}
        GROUP BY pt.id, pt.party_name
        ORDER BY pt.party_name`,
      [...values, account.normal_balance],
    );

    const rows = result.rows.map((row) => ({
      ...row,
      debit: Number(row.debit),
      credit: Number(row.credit),
      balance: Number(row.balance),
    }));

    res.json({
      data: {
        account,
        rows,
        totals: {
          debit: rows.reduce((sum, row) => sum + row.debit, 0),
          credit: rows.reduce((sum, row) => sum + row.credit, 0),
          balance: rows.reduce((sum, row) => sum + row.balance, 0),
        },
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);



/** Party sub-ledger: one party's journal lines with opening and running balance. */
reportsRoutes.post(
  '/party-sub-ledger',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    if (!params.party_id) throw new ApiError(400, 'party_id is required');

    const partyResult = await query(
      `SELECT p.id, p.party_name, p.source_type, p.party_date, p.status,
              p.chart_of_accounts_id, a.account_code, a.name_en AS account_name,
              a.account_type, a.normal_balance
         FROM c_parties p
         LEFT JOIN b_chart_of_accounts a ON a.id = p.chart_of_accounts_id
        WHERE p.id = $1`,
      [params.party_id],
    );
    const party = partyResult.rows[0];
    if (!party) throw new ApiError(404, 'Party not found');

    const openingValues = [params.party_id];
    const openingConditions = [
      `j.status = 'Active'`,
      `l.status = 'Active'`,
      `l.party_id = $1`,
      `j.journal_date < $2`,
    ];
    if (params.from) {
      openingValues.push(params.from);
    } else {
      // Without a start date there is no earlier movement.
      openingConditions.push('false');
      openingValues.push(null);
    }
    openingValues.push(params.society_id);
    openingConditions.push(`j.society_id = $${openingValues.length}`);
    openingValues.push(params.branch_id);
    openingConditions.push(`j.branch_id = $${openingValues.length}`);

    let opening = 0;
    if (params.from) {
      const openingResult = await query(
        `SELECT coalesce(sum(l.debit - l.credit), 0) AS net
           FROM d_journal_lines l
           JOIN d_journal_entries j ON j.id = l.journal_entry_id
          WHERE ${openingConditions.join(' AND ')}`,
        openingValues,
      );
      opening = Number(openingResult.rows[0]?.net ?? 0);
    }

    const values = [params.party_id];
    const conditions = [
      `j.status = 'Active'`,
      `l.status = 'Active'`,
      `l.party_id = $1`,
    ];
    if (params.from) {
      values.push(params.from);
      conditions.push(`j.journal_date >= $${values.length}`);
    }
    if (params.to) {
      values.push(params.to);
      conditions.push(`j.journal_date <= $${values.length}`);
    }
    values.push(params.society_id);
    conditions.push(`j.society_id = $${values.length}`);
    values.push(params.branch_id);
    conditions.push(`j.branch_id = $${values.length}`);

    const result = await query(
      `SELECT j.id AS journal_entry_id, j.journal_no, j.journal_date,
              j.journal_type, l.line_no, l.description,
              l.account_id, a.account_code, a.name_en AS account_name,
              l.debit, l.credit
         FROM d_journal_lines l
         JOIN d_journal_entries j ON j.id = l.journal_entry_id
         JOIN b_chart_of_accounts a ON a.id = l.account_id
        WHERE ${conditions.join(' AND ')}
        ORDER BY j.journal_date, j.journal_no, l.line_no`,
      values,
    );

    let running = opening;
    const rows = result.rows.map((row) => {
      const debit = Number(row.debit);
      const credit = Number(row.credit);
      running += debit - credit;
      return { ...row, debit, credit, balance: running };
    });

    res.json({
      data: {
        party,
        openingBalance: opening,
        closingBalance: running,
        rows,
        totals: {
          debit: rows.reduce((sum, row) => sum + row.debit, 0),
          credit: rows.reduce((sum, row) => sum + row.credit, 0),
        },
      },
      meta: { success: true, message: 'Data retrieved successfully', rows: rows.length },
    });
  }),
);

reportsRoutes.post(
  "/get-sub-ledger-balance",
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};
    const { society_id, branch_id } = reqBody;
    const params = [society_id, branch_id];

    const sql = `SELECT c.account_type, c.name_en AS chart_of_accounts_name, p.party_name AS sub_gl_name, SUM(jl.debit) AS debit_amt, SUM(jl.credit) AS credit_amt,
    SUM(jl.debit) - SUM(jl.credit) AS balance_amt
FROM d_journal_lines jl
JOIN c_parties p on jl.party_id = p.id
JOIN b_chart_of_accounts c on p.chart_of_accounts_id = c.id
WHERE jl.society_id = $1
    AND jl.branch_id = $2
GROUP BY c.account_type, c.name_en, p.party_name
ORDER BY c.account_type, c.name_en, p.party_name`;
    const result = await query(sql, params);
    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: "Data retrived successfully",
        rows: result.rows.length,
      },
    });
  }),
);