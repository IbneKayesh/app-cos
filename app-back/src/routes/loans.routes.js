import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import {
  insertJournal,
  roundMoney,
  toAmount,
  today,
} from '../utils/posting.js';

export const loansRoutes = Router();

async function loadLoan(id, client = { query }) {
  const result = await client.query(
    `SELECT l.*, ma.account_no, m.name_en AS member_name, b.name_en AS branch_name
       FROM c_loans l
       JOIN c_member_accounts ma ON ma.id = l.member_account_id
       JOIN c_members m ON m.id = ma.member_id
    LEFT JOIN a_branches b ON b.id = l.branch_id
      WHERE l.id = $1`,
    [id],
  );
  const loan = result.rows[0];
  if (!loan) throw new ApiError(404, 'Loan not found');
  return loan;
}

function addMonths(date, months) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next.toISOString().slice(0, 10);
}

function addDays(date, days) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + Number(days || 0));
  return next.toISOString().slice(0, 10);
}

function durationInYears(loan) {
  const duration = Number(loan.duration) || 0;
  if (loan.duration_unit === 'Days') return duration / 365;
  if (loan.duration_unit === 'Years') return duration;
  return duration / 12;
}

/** Builds installment rows: equal principal and equal profit, adjusted on the last row. */
function buildSchedule(loan) {
  const count = Math.max(1, Number(loan.total_installments) || 1);
  const principal = roundMoney(loan.principal_amount);
  const totalProfit = roundMoney(principal * (Number(loan.profit_rate) / 100) * durationInYears(loan));

  const principalShare = Math.floor((principal / count) * 10000) / 10000;
  const profitShare = Math.floor((totalProfit / count) * 10000) / 10000;

  const rows = [];
  let principalLeft = principal;
  let profitLeft = totalProfit;

  for (let index = 1; index <= count; index += 1) {
    const last = index === count;
    const principalDue = last ? roundMoney(principalLeft) : principalShare;
    const profitDue = last ? roundMoney(profitLeft) : profitShare;
    principalLeft = roundMoney(principalLeft - principalDue);
    profitLeft = roundMoney(profitLeft - profitDue);

    const dueDate =
      loan.duration_unit === 'Days'
        ? addDays(loan.disbursement_date, Math.round((Number(loan.duration) / count) * index))
        : addMonths(loan.disbursement_date, index);

    rows.push({
      installment_no: index,
      due_date: dueDate,
      principal_due: principalDue,
      profit_due: profitDue,
      total_due: roundMoney(principalDue + profitDue),
    });
  }

  return rows;
}

/** Applies a payment to the earliest unpaid installments. */
async function applyToSchedule(client, { loanId, amount, profitAmount, date }) {
  let principalLeft = roundMoney(amount);
  let profitLeft = roundMoney(profitAmount);

  const result = await client.query(
    `SELECT * FROM c_loan_schedules
      WHERE loan_id = $1
      ORDER BY installment_no`,
    [loanId],
  );

  for (const row of result.rows) {
    let principalPaid = Number(row.principal_paid);
    let profitPaid = Number(row.profit_paid);
    const principalDue = Number(row.principal_due);
    const profitDue = Number(row.profit_due);

    if (principalLeft > 0 && principalPaid < principalDue) {
      const applied = Math.min(principalLeft, principalDue - principalPaid);
      principalPaid = roundMoney(principalPaid + applied);
      principalLeft = roundMoney(principalLeft - applied);
    }
    if (profitLeft > 0 && profitPaid < profitDue) {
      const applied = Math.min(profitLeft, profitDue - profitPaid);
      profitPaid = roundMoney(profitPaid + applied);
      profitLeft = roundMoney(profitLeft - applied);
    }

    const changed = principalPaid !== Number(row.principal_paid) || profitPaid !== Number(row.profit_paid);
    if (!changed) continue;

    const paid = principalPaid >= principalDue && profitPaid >= profitDue;
    const partial = !paid && (principalPaid > 0 || profitPaid > 0);

    await client.query(
      `UPDATE c_loan_schedules
          SET principal_paid = $1, profit_paid = $2, paid_date = $3,
              status = $4, updated_at = now()
        WHERE id = $5`,
      [
        principalPaid,
        profitPaid,
        date,
        paid ? 'Paid' : partial ? 'Partial' : 'Pending',
        row.id,
      ],
    );
  }
}

loansRoutes.post(
  '/approve',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');

    const result = await query(
      `UPDATE c_loans
          SET status = 'Approved',
              approval_date = $1,
              updated_by = $2,
              updated_at = now()
        WHERE id = $3 AND status IN ('Applied', 'Pending')
        RETURNING id`,
      [body.approval_date || today(), env.systemUserId, body.id],
    );
    if (!result.rows[0]) {
      throw new ApiError(400, 'Only an applied loan can be approved');
    }

    res.json({
      data: await loadLoan(body.id),
      meta: { success: true, message: 'Data updated successfully', rows: 1 },
    });
  }),
);

loansRoutes.post(
  '/disburse',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    if (!body.cash_account_id) throw new ApiError(400, 'cash_account_id is required');

    const loan = await loadLoan(body.id);
    if (loan.status !== 'Approved') {
      throw new ApiError(400, 'Approve the loan before disbursing it');
    }

    const amount = toAmount(loan.principal_amount, 'Principal');
    const date = body.date || today();

    const cashResult = await query(
      `SELECT id, name_en FROM b_chart_of_accounts WHERE id = $1`,
      [body.cash_account_id],
    );
    const cash = cashResult.rows[0];
    if (!cash) throw new ApiError(404, 'Cash/bank ledger not found');

    const societyId = loan.society_id || env.defaultSocietyId;
    const schedule = buildSchedule({ ...loan, disbursement_date: date });

    const entryId = await withTransaction(async (client) => {
      const narration =
        body.narration || `Loan disbursement ${loan.loan_no} — ${loan.member_name}`;

      const entry = await insertJournal(client, {
        societyId,
        branchId: loan.branch_id,
        date,
        journalType: 'Payment',
        sourceType: 'Loan',
        sourceId: loan.id,
        narration,
        prefix: 'LND',
        lines: [
          {
            account_id: loan.ledger_account_id,
            party_id: loan.party_id,
            description: narration,
            debit: amount,
          },
          {
            account_id: cash.id,
            party_id: loan.party_id,
            description: `Paid from ${cash.name_en}`,
            credit: amount,
          },
        ],
      });

      for (const row of schedule) {
        await client.query(
          `INSERT INTO c_loan_schedules
             (society_id, branch_id, loan_id, installment_no, due_date,
              principal_due, profit_due, total_due, principal_paid, profit_paid,
              status, created_by, updated_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,0,0,'Pending',$9,$9)`,
          [
            societyId,
            loan.branch_id,
            loan.id,
            row.installment_no,
            row.due_date,
            row.principal_due,
            row.profit_due,
            row.total_due,
            env.systemUserId,
          ],
        );
      }

      await client.query(
        `UPDATE c_loans
            SET status = 'Active', disbursement_date = $1,
                outstanding_principal = $2, updated_by = $3, updated_at = now()
          WHERE id = $4`,
        [date, amount, env.systemUserId, loan.id],
      );

      return entry.id;
    });

    const journal = await query(
      `SELECT journal_no, journal_date FROM b_journal_entries WHERE id = $1`,
      [entryId],
    );

    res.status(201).json({
      data: {
        loan: await loadLoan(loan.id),
        journal: journal.rows[0],
        schedule,
      },
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

loansRoutes.post(
  '/collect',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    if (!body.cash_account_id) throw new ApiError(400, 'cash_account_id is required');

    const loan = await loadLoan(body.id);
    if (loan.status !== 'Active') {
      throw new ApiError(400, 'Only an active loan can collect payments');
    }

    const amount = toAmount(body.amount, 'Payment amount');
    const date = body.date || today();
    const outstanding = Number(loan.outstanding_principal);
    const principalPortion = roundMoney(Math.min(amount, outstanding));
    const profitPortion = roundMoney(amount - principalPortion);
    const societyId = loan.society_id || env.defaultSocietyId;

    const cashResult = await query(
      `SELECT id, name_en FROM b_chart_of_accounts WHERE id = $1`,
      [body.cash_account_id],
    );
    const cash = cashResult.rows[0];
    if (!cash) throw new ApiError(404, 'Cash/bank ledger not found');

    const entryId = await withTransaction(async (client) => {
      const narration =
        body.narration || `Loan payment ${loan.loan_no} — ${loan.member_name}`;

      const lines = [
        {
          account_id: cash.id,
          party_id: loan.party_id,
          description: narration,
          debit: amount,
        },
      ];
      if (principalPortion > 0) {
        lines.push({
          account_id: loan.ledger_account_id,
          party_id: loan.party_id,
          description: 'Principal repayment',
          credit: principalPortion,
        });
      }
      if (profitPortion > 0) {
        lines.push({
          account_id: loan.income_account_id,
          party_id: loan.party_id,
          description: 'Profit income',
          credit: profitPortion,
        });
      }

      const entry = await insertJournal(client, {
        societyId,
        branchId: loan.branch_id,
        date,
        journalType: 'Receipt',
        sourceType: 'Loan',
        sourceId: loan.id,
        narration,
        prefix: 'LNP',
        lines,
      });

      const remaining = roundMoney(outstanding - principalPortion);
      await client.query(
        `UPDATE c_loans
            SET outstanding_principal = $1,
                status = $2,
                updated_by = $3,
                updated_at = now()
          WHERE id = $4`,
        [remaining, remaining <= 0 ? 'Closed' : 'Active', env.systemUserId, loan.id],
      );

      await applyToSchedule(client, {
        loanId: loan.id,
        amount: principalPortion,
        profitAmount: profitPortion,
        date,
      });

      return entry.id;
    });

    const journal = await query(
      `SELECT journal_no, journal_date FROM b_journal_entries WHERE id = $1`,
      [entryId],
    );

    res.status(201).json({
      data: {
        loan: await loadLoan(loan.id),
        journal: journal.rows[0],
        principalPortion,
        profitPortion,
      },
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);

loansRoutes.post(
  '/penalty',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    if (!body.cash_account_id) throw new ApiError(400, 'cash_account_id is required');

    const loan = await loadLoan(body.id);
    if (!['Active', 'Closed'].includes(loan.status)) {
      throw new ApiError(400, 'Penalties can only be charged on a disbursed loan');
    }

    const amount = toAmount(body.amount, 'Penalty amount');
    const date = body.penalty_date || body.date || today();
    const societyId = loan.society_id || env.defaultSocietyId;

    const cashResult = await query(
      `SELECT id, name_en FROM b_chart_of_accounts WHERE id = $1`,
      [body.cash_account_id],
    );
    const cash = cashResult.rows[0];
    if (!cash) throw new ApiError(404, 'Cash/bank ledger not found');

    const penalty = await withTransaction(async (client) => {
      const narration =
        body.reason || `Loan penalty ${loan.loan_no} — ${loan.member_name}`;

      const entry = await insertJournal(client, {
        societyId,
        branchId: loan.branch_id,
        date,
        journalType: 'Receipt',
        sourceType: 'Loan Penalty',
        sourceId: loan.id,
        narration,
        prefix: 'LNL',
        lines: [
          {
            account_id: cash.id,
            party_id: loan.party_id,
            description: narration,
            debit: amount,
          },
          {
            account_id: loan.penalty_account_id,
            party_id: loan.party_id,
            description: 'Penalty income',
            credit: amount,
          },
        ],
      });

      const created = await client.query(
        `INSERT INTO c_loan_penalties
           (society_id, branch_id, loan_id, journal_entry_id, penalty_date,
            amount, paid_amount, reason, status, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$6,$7,'Paid',$8,$8)
         RETURNING *`,
        [
          societyId,
          loan.branch_id,
          loan.id,
          entry.id,
          date,
          amount,
          narration,
          env.systemUserId,
        ],
      );

      return created.rows[0];
    });

    res.status(201).json({
      data: penalty,
      meta: { success: true, message: 'Data inserted successfully', rows: 1 },
    });
  }),
);
