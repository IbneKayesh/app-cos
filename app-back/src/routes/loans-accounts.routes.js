import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { env } from '../config/env.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { nextNumber } from '../utils/numbers.js';
import { assertValidDate, validateDateRange } from '../utils/dates.js';
import { validateBody } from '../utils/validateBody.js';
import {
  findOrCreateParty,
  insertJournal,
  roundMoney,
  toAmount,
  today,
} from '../utils/journal.js';
import { createApprovalRequest } from '../utils/approvals.js';
import { createNotification } from '../utils/notifications.js';
import { assertSavingsDebit, loadSavingsAccount } from '../utils/savings.js';

export const loansAccountsRoutes = Router();

const STATUSES = ['Applied', 'Approved', 'Active', 'Closed', 'Rejected', 'Defaulted'];
const UNITS = ['Days', 'Months', 'Years'];
const INCOME_ACCOUNT_CODE = '4040'; // Loan Profit Income; also used for penalties until a dedicated ledger exists.

const SELECT_LOAN = `
  SELECT l.*, m.name_en AS member_name, m.member_no,
         b.name_en AS branch_name, p.party_name,
         pr.name_en AS product_name, pr.product_category,
         pr.chart_of_accounts_id AS chart_of_accounts_id,
         s.savings_account_no,
         COALESCE((
           SELECT sum(pen.amount - pen.paid_amount)
             FROM e_loan_penalties pen
            WHERE pen.loan_account_id = l.id AND pen.status IN ('Pending', 'Partial')
         ), 0) AS penalty_due
    FROM c_loan_accounts l
    LEFT JOIN b_members m ON m.id = l.member_id
    LEFT JOIN a_branches b ON b.id = l.branch_id
    LEFT JOIN c_parties p ON p.id = l.sub_ledger_id
    LEFT JOIN b_products pr ON pr.id = l.product_id
    LEFT JOIN c_savings_accounts s ON s.id = l.savings_id`;

function normalizeUnit(value, label = 'duration_unit') {
  const text = String(value || '').trim().toLowerCase();
  const unit = UNITS.find((item) => item.toLowerCase() === text);
  if (!unit) throw new ApiError(400, `${label} must be one of ${UNITS.join(', ')}`);
  return unit;
}

function validateNumbers(body) {
  const principal = Number(body.principal_amount);
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new ApiError(400, 'principal_amount must be greater than zero');
  }
  const rate = Number(body.profit_rate);
  if (!Number.isFinite(rate) || rate < 0) {
    throw new ApiError(400, 'profit_rate must be zero or greater');
  }
  const duration = Number(body.duration);
  if (!Number.isInteger(duration) || duration < 1) {
    throw new ApiError(400, 'duration must be a whole number of at least 1');
  }
  const installments = Number(body.total_installments);
  if (!Number.isInteger(installments) || installments < 1) {
    throw new ApiError(400, 'total_installments must be a whole number of at least 1');
  }
  if (!String(body.calculation_method || '').trim()) {
    throw new ApiError(400, 'calculation_method is required');
  }
}

async function loadLoanRow(id, client = null) {
  const run = client ? client.query.bind(client) : query;
  const result = await run(`${SELECT_LOAN} WHERE l.id = $1`, [id]);
  if (!result.rows[0]) throw new ApiError(404, 'Loan account not found');
  return result.rows[0];
}

async function loadLoanDetail(id) {
  await refreshOverdueSchedules(id);
  const loan = await loadLoanRow(id);
  const [schedules, penalties] = await Promise.all([
    query(
      `SELECT * FROM e_loan_schedules
        WHERE loan_account_id = $1
        ORDER BY installment_no`,
      [id],
    ),
    query(
      `SELECT * FROM e_loan_penalties
        WHERE loan_account_id = $1
        ORDER BY penalty_date DESC, created_at DESC`,
      [id],
    ),
  ]);
  return { ...loan, schedules: schedules.rows, penalties: penalties.rows };
}

async function refreshOverdueSchedules(loanId) {
  await query(
    `UPDATE e_loan_schedules
        SET status = 'Overdue', updated_at = now()
      WHERE loan_account_id = $1
        AND status IN ('Pending', 'Partial')
        AND due_date < CURRENT_DATE
        AND (principal_paid < principal_due OR profit_paid < profit_due)`,
    [loanId],
  );
}

async function validateLoanReferences(body, { current = null } = {}) {
  const societyId = body.society_id || current?.society_id || env.defaultSocietyId;
  const branchId = body.branch_id ?? current?.branch_id;

  const branch = await query(
    `SELECT id FROM a_branches WHERE id = $1 AND society_id = $2`,
    [branchId, societyId],
  );
  if (!branch.rows[0]) throw new ApiError(404, 'Branch not found');

  const member = await query(
    `SELECT id, name_en, status FROM b_members WHERE id = $1 AND society_id = $2`,
    [body.member_id, societyId],
  );
  if (!member.rows[0]) throw new ApiError(404, 'Member not found');
  if (member.rows[0].status !== 'Active') {
    throw new ApiError(400, 'Member is not active');
  }

  const product = await query(
    `SELECT id, name_en, chart_of_accounts_id, product_category, status
       FROM b_products
      WHERE id = $1 AND society_id = $2`,
    [body.product_id, societyId],
  );
  if (!product.rows[0]) throw new ApiError(404, 'Loan product not found');
  if (product.rows[0].product_category !== 'LOAN') {
    throw new ApiError(400, 'Selected product is not a LOAN product');
  }
  if (product.rows[0].status !== 'Active') {
    throw new ApiError(400, 'Selected loan product is not active');
  }
  if (!product.rows[0].chart_of_accounts_id) {
    throw new ApiError(400, 'Loan product has no receivable ledger');
  }

  if (!body.savings_id) {
    throw new ApiError(400, 'savings_id is required');
  }
  const savings = await query(
    `SELECT id, member_id, status FROM c_savings_accounts WHERE id = $1 AND society_id = $2`,
    [body.savings_id, societyId],
  );
  if (!savings.rows[0]) throw new ApiError(404, 'Savings account not found');
  if (savings.rows[0].member_id !== body.member_id) {
    throw new ApiError(400, 'Savings account does not belong to this member');
  }

  return { societyId, branchId, member: member.rows[0], product: product.rows[0] };
}

async function findOrCreateMemberParty(client, member, { branchId, societyId, date }) {
  const existing = await client.query(
    `SELECT id FROM c_parties
      WHERE account_id = $1 AND source_type IN ('Member Accounts', 'Employees')
      ORDER BY created_at`,
    [member.id],
  );
  if (existing.rows[0]) return existing.rows[0].id;

  return findOrCreateParty(client, {
    name: member.name_en,
    branchId,
    societyId,
    date,
    sourceType: 'Member Accounts',
    accountId: member.id,
    chartOfAccountsId: null,
  });
}

async function loadIncomeAccount(client, societyId) {
  const result = await client.query(
    `SELECT id, name_en, account_code
       FROM b_chart_of_accounts
      WHERE society_id = $1 AND account_code = $2
      ORDER BY created_at`,
    [societyId, INCOME_ACCOUNT_CODE],
  );
  if (!result.rows[0]) {
    throw new ApiError(400, `Loan Profit Income ledger (${INCOME_ACCOUNT_CODE}) not found`);
  }
  return result.rows[0];
}

async function loadCashAccount(client, id) {
  const result = await client.query(
    `SELECT id, name_en, account_code
       FROM b_chart_of_accounts
      WHERE id = $1 AND account_type = 'ASSET' AND status = 'Active'`,
    [id],
  );
  if (!result.rows[0]) throw new ApiError(400, 'Cash/bank ledger not found or not active');
  return result.rows[0];
}

async function ledgerParty(client, account, { branchId, societyId, date, sourceType = 'Loan' }) {
  return findOrCreateParty(client, {
    name: account.name_en,
    branchId,
    societyId,
    date,
    sourceType,
    accountId: account.id,
  });
}

function addDuration(date, amount, unit) {
  const [year, month, day] = date.split('-').map(Number);
  const value = new Date(Date.UTC(year, month - 1, day));
  if (unit === 'Days') value.setUTCDate(value.getUTCDate() + amount);
  if (unit === 'Months') value.setUTCMonth(value.getUTCMonth() + amount);
  if (unit === 'Years') value.setUTCFullYear(value.getUTCFullYear() + amount);
  return value.toISOString().slice(0, 10);
}

/** Builds the installment plan from principal, rate, duration and method. */
function buildSchedule(loan, startDate) {
  const installments = Number(loan.total_installments);
  const duration = Number(loan.duration);
  const unit = normalizeUnit(loan.duration_unit);
  const principal = roundMoney(loan.principal_amount);
  const rate = Number(loan.profit_rate);
  const method = String(loan.calculation_method || '').toLowerCase();
  const reducing = method.includes('reduc') || method.includes('declin');
  const years = unit === 'Days' ? duration / 365 : unit === 'Months' ? duration / 12 : duration;
  const flatProfit = roundMoney(principal * (rate / 100) * years);
  const equalPrincipal = roundMoney(principal / installments);
  const periodYears = years / installments;

  const rows = [];
  let remainingPrincipal = principal;
  let profitLeft = flatProfit;

  for (let index = 1; index <= installments; index += 1) {
    let principalDue;
    let profitDue;

    if (reducing) {
      principalDue = index === installments ? remainingPrincipal : Math.min(equalPrincipal, remainingPrincipal);
      profitDue = roundMoney(remainingPrincipal * (rate / 100) * periodYears);
    } else {
      principalDue = index === installments ? remainingPrincipal : Math.min(equalPrincipal, remainingPrincipal);
      profitDue =
        index === installments ? profitLeft : Math.min(roundMoney(flatProfit / installments), profitLeft);
    }

    principalDue = roundMoney(principalDue);
    profitDue = roundMoney(profitDue);
    remainingPrincipal = roundMoney(remainingPrincipal - principalDue);
    profitLeft = roundMoney(profitLeft - profitDue);

    const units = Math.max(1, Math.round((duration * index) / installments));
    rows.push({
      installment_no: index,
      due_date: addDuration(startDate, units, unit),
      principal_due: principalDue,
      profit_due: profitDue,
      total_due: roundMoney(principalDue + profitDue),
    });
  }

  return rows;
}

loansAccountsRoutes.post(
  '/get-all',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const values = [];
    const conditions = [];

    if (body.q) {
      values.push(`%${body.q}%`);
      const index = values.length;
      conditions.push(
        `(l.loan_account_no ILIKE $${index} OR m.name_en ILIKE $${index} OR m.member_no ILIKE $${index} OR pr.name_en ILIKE $${index})`,
      );
    }
    values.push(body.society_id);
    conditions.push(`l.society_id = $${values.length}`);
    values.push(body.branch_id);
    conditions.push(`l.branch_id = $${values.length}`);
    if (body.member_id) {
      values.push(body.member_id);
      conditions.push(`l.member_id = $${values.length}`);
    }
    if (body.status) {
      if (!STATUSES.includes(body.status)) throw new ApiError(400, 'Invalid loan status');
      values.push(body.status);
      conditions.push(`l.status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `${SELECT_LOAN} ${where}
        ORDER BY l.application_date DESC, l.created_at DESC`,
      values,
    );

    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: 'Data retrieved successfully',
        rows: result.rows.length,
      },
    });
  }),
);

loansAccountsRoutes.post(
  '/create',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.society_id) body.society_id = env.defaultSocietyId;
    validateBody([
      'branch_id',
      'member_id',
      'product_id',
      'principal_amount',
      'profit_rate',
      'calculation_method',
      'application_date',
      'duration',
      'duration_unit',
      'total_installments',
    ], body);
    validateNumbers(body);

    const applicationDate = assertValidDate(body.application_date, 'application_date');
    const unit = normalizeUnit(body.duration_unit);
    const refs = await validateLoanReferences(body);
    const actor = body.user_id || body.created_by;

    const newLoan = await withTransaction(async (client) => {
      const loanAccountNo = await nextNumber(client, {
        table: 'c_loan_accounts',
        column: 'loan_account_no',
        prefix: 'LOAN',
        pad: 5,
        societyId: refs.societyId,
      });

      const partyId = await findOrCreateMemberParty(client, refs.member, {
        branchId: refs.branchId,
        societyId: refs.societyId,
        date: applicationDate,
      });

      const inserted = await client.query(
        `INSERT INTO c_loan_accounts
           (society_id, branch_id, member_id, product_id, sub_ledger_id, savings_id,
            loan_account_no, purpose, principal_amount, profit_rate, calculation_method,
            application_date, duration, duration_unit, total_installments,
            outstanding_principal, status, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,0,'Applied',$16,$16)
         RETURNING id`,
        [
          refs.societyId,
          refs.branchId,
          body.member_id,
          body.product_id,
          partyId,
          body.savings_id || null,
          loanAccountNo,
          body.purpose || null,
          roundMoney(body.principal_amount),
          Number(body.profit_rate),
          String(body.calculation_method).trim(),
          applicationDate,
          Number(body.duration),
          unit,
          Number(body.total_installments),
          actor,
        ],
      );
      const loanId = inserted.rows[0].id;
      const approval = await createApprovalRequest(client, {
        societyId: refs.societyId,
        branchId: refs.branchId,
        entityType: 'Loan',
        action: 'Approve',
        entityId: loanId,
        title: `Loan application: ${loanAccountNo} — ${refs.member.name_en}`,
        payload: { loan_id: loanId, loan_account_no: loanAccountNo },
        userId: actor,
      });
      return { loanId, approval };
    });

    res.status(201).json({
      data: {
        ...(await loadLoanDetail(newLoan.loanId)),
        approval_id: newLoan.approval.id,
        request_no: newLoan.approval.request_no,
      },
      meta: { success: true, message: 'Loan application submitted for approval', rows: 1 },
    });
  }),
);

loansAccountsRoutes.post(
  '/update',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');

    const current = await loadLoanRow(body.id);
    if (!['Applied', 'Approved'].includes(current.status)) {
      throw new ApiError(400, `A ${current.status.toLowerCase()} loan cannot be edited`);
    }

    const merged = {
      ...current,
      ...body,
    };
    if (!merged.society_id) merged.society_id = env.defaultSocietyId;
    validateBody([
      'branch_id',
      'member_id',
      'product_id',
      'principal_amount',
      'profit_rate',
      'calculation_method',
      'application_date',
      'duration',
      'duration_unit',
      'total_installments',
    ], merged);
    validateNumbers(merged);
    const applicationDate = assertValidDate(merged.application_date, 'application_date');
    validateDateRange(applicationDate, merged.approval_date, {
      startLabel: 'application_date',
      endLabel: 'approval_date',
    });
    const unit = normalizeUnit(merged.duration_unit);
    const refs = await validateLoanReferences(merged, { current });

    await withTransaction(async (client) => {
      const memberChanged = body.member_id && body.member_id !== current.member_id;
      const partyId = memberChanged
        ? await findOrCreateMemberParty(client, refs.member, {
            branchId: refs.branchId,
            societyId: refs.societyId,
            date: applicationDate,
          })
        : current.sub_ledger_id;

      const result = await client.query(
        `UPDATE c_loan_accounts
            SET branch_id = $1,
                member_id = $2,
                product_id = $3,
                sub_ledger_id = $4,
                savings_id = $5,
                purpose = $6,
                principal_amount = $7,
                profit_rate = $8,
                calculation_method = $9,
                application_date = $10,
                duration = $11,
                duration_unit = $12,
                total_installments = $13,
                updated_by = $14,
                updated_at = now()
          WHERE id = $15
          RETURNING id`,
        [
          refs.branchId,
          merged.member_id,
          merged.product_id,
          partyId,
          merged.savings_id || null,
          merged.purpose || null,
          roundMoney(merged.principal_amount),
          Number(merged.profit_rate),
          String(merged.calculation_method).trim(),
          applicationDate,
          Number(merged.duration),
          unit,
          Number(merged.total_installments),
          body.user_id || body.updated_by,
          body.id,
        ],
      );
      if (!result.rows[0]) throw new ApiError(404, 'Record not found');
    });

    res.json({
      data: { id: body.id },
      meta: { success: true, message: 'Loan updated', rows: 1 },
    });
  }),
);

loansAccountsRoutes.post(
  '/delete',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const current = await loadLoanRow(id);
    if (!['Applied', 'Approved'].includes(current.status)) {
      throw new ApiError(400, `A ${current.status.toLowerCase()} loan cannot be deleted`);
    }
    const result = await query(
      `DELETE FROM c_loan_accounts WHERE id = $1 AND status IN ('Applied', 'Approved')`,
      [id],
    );
    if (!result.rowCount) throw new ApiError(404, 'Record not found');
    res.json({
      data: { id },
      meta: { success: true, message: 'Loan deleted', rows: result.rowCount },
    });
  }),
);

loansAccountsRoutes.post(
  '/approve',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    const current = await loadLoanRow(body.id);
    if (current.status !== 'Applied') {
      throw new ApiError(400, 'Only an Applied loan can be approved');
    }
    const approvalDate = assertValidDate(body.approval_date || today(), 'approval_date');
    validateDateRange(current.application_date, approvalDate, {
      startLabel: 'application_date',
      endLabel: 'approval_date',
    });
    const reviewerId = body.user_id;
    await query(
      `UPDATE c_loan_accounts
          SET status = 'Approved', approval_date = $1,
              updated_by = $2, updated_at = now()
        WHERE id = $3`,
      [approvalDate, reviewerId, body.id],
    );
    await query(
      `UPDATE f_approval_requests
          SET status = 'Approved', reviewed_by = $1, reviewed_at = now(),
              updated_by = $1, updated_at = now()
        WHERE entity_type = 'Loan' AND entity_id = $2 AND status = 'Pending'`,
      [reviewerId, body.id],
    );
    await createNotification({ query }, {
      societyId: current.society_id,
      branchId: current.branch_id,
      userId: current.member_id,
      title: 'Loan approved',
      message: `Loan ${current.loan_account_no} is approved.`,
      category: 'Loan',
      entityType: 'Loan',
      entityId: body.id,
      createdBy: reviewerId,
    });
    res.json({
      data: await loadLoanDetail(body.id),
      meta: { success: true, message: 'Loan approved', rows: 1 },
    });
  }),
);

loansAccountsRoutes.post(
  '/reject',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    const current = await loadLoanRow(body.id);
    if (!['Applied', 'Approved'].includes(current.status)) {
      throw new ApiError(400, `A ${current.status.toLowerCase()} loan cannot be rejected`);
    }
    const reviewerId = body.user_id;
    await query(
      `UPDATE c_loan_accounts
          SET status = 'Rejected', updated_by = $1, updated_at = now()
        WHERE id = $2`,
      [reviewerId, body.id],
    );
    await query(
      `UPDATE f_approval_requests
          SET status = 'Rejected', reviewed_by = $1, reviewed_at = now(),
              updated_by = $1, updated_at = now()
        WHERE entity_type = 'Loan' AND entity_id = $2 AND status = 'Pending'`,
      [reviewerId, body.id],
    );
    await createNotification({ query }, {
      societyId: current.society_id,
      branchId: current.branch_id,
      userId: current.member_id,
      title: 'Loan rejected',
      message: `Loan ${current.loan_account_no} was rejected.`,
      category: 'Approval',
      entityType: 'Loan',
      entityId: body.id,
      createdBy: reviewerId,
    });
    res.json({
      data: await loadLoanDetail(body.id),
      meta: { success: true, message: 'Loan rejected', rows: 1 },
    });
  }),
);

loansAccountsRoutes.post(
  '/disburse',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    const date = assertValidDate(body.date || today(), 'date');

    await withTransaction(async (client) => {
      const current = await loadLoanRow(body.id, client);
      if (current.status !== 'Approved') {
        throw new ApiError(400, 'Only an Approved loan can be disbursed');
      }
      validateDateRange(current.application_date, date, {
        startLabel: 'application_date',
        endLabel: 'disbursement_date',
      });
      if (!current.savings_id) {
        throw new ApiError(400, 'Link a savings account before loan disbursement');
      }
      const savings = await loadSavingsAccount(client, current.savings_id);
      if (!current.chart_of_accounts_id) {
        throw new ApiError(400, 'Loan product has no receivable ledger');
      }
      const receivableAccount = await client.query(
        `SELECT id, name_en FROM b_chart_of_accounts WHERE id = $1`,
        [current.chart_of_accounts_id],
      );
      if (!receivableAccount.rows[0]) {
        throw new ApiError(400, 'Loan receivable ledger not found');
      }

      const schedules = buildSchedule(current, date);
      for (const row of schedules) {
        await client.query(
          `INSERT INTO e_loan_schedules
             (society_id, branch_id, loan_account_id, installment_no, due_date,
              principal_due, profit_due, total_due, principal_paid, profit_paid,
              status, created_by, updated_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,0,0,'Pending',$9,$9)`,
          [
            current.society_id,
            current.branch_id,
            current.id,
            row.installment_no,
            row.due_date,
            row.principal_due,
            row.profit_due,
            row.total_due,
            body.user_id ?? null,
          ],
        );
      }

      const principal = roundMoney(current.principal_amount);
      const narration = body.narration || `Loan disbursement — ${current.loan_account_no}`;
      await insertJournal(client, {
        societyId: current.society_id,
        branchId: current.branch_id,
        date,
        journalType: 'Contra',
        sourceType: 'Loan',
        sourceId: current.id,
        narration,
        prefix: 'LND',
        lines: [
          {
            account_id: receivableAccount.rows[0].id,
            party_id: current.sub_ledger_id,
            description: narration,
            debit: principal,
          },
          {
            account_id: savings.ledger_account_id,
            party_id: savings.party_id,
            description: narration,
            credit: principal,
          },
        ],
      });
      await createNotification(client, {
        societyId: current.society_id,
        branchId: current.branch_id,
        userId: current.member_id,
        title: 'Loan disbursed',
        message: `${principal} was credited to savings account ${savings.savings_account_no} for loan ${current.loan_account_no}.`,
        category: 'Loan',
        entityType: 'Loan',
        entityId: current.id,
        createdBy: body.user_id,
      });

      await client.query(
        `UPDATE c_loan_accounts
            SET status = 'Active',
                disbursement_date = $1,
                outstanding_principal = $2,
                updated_by = $3,
                updated_at = now()
          WHERE id = $4`,
        [date, principal, body.user_id ?? null, current.id],
      );
    });

    res.json({
      data: await loadLoanDetail(body.id),
      meta: { success: true, message: 'Loan disbursed and schedule generated', rows: 1 },
    });
  }),
);

loansAccountsRoutes.post(
  '/schedules',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const loanId = body.loan_account_id || body.loan_id || body.id;
    if (!loanId) throw new ApiError(400, 'loan_account_id is required');
    await loadLoanRow(loanId);
    await refreshOverdueSchedules(loanId);
    const result = await query(
      `SELECT * FROM e_loan_schedules
        WHERE loan_account_id = $1
        ORDER BY installment_no`,
      [loanId],
    );
    res.json({
      data: result.rows,
      meta: { success: true, message: 'Data retrieved successfully', rows: result.rows.length },
    });
  }),
);

loansAccountsRoutes.post(
  '/collect',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    const amount = toAmount(body.amount, 'amount');
    const date = assertValidDate(body.date || today(), 'date');

    await withTransaction(async (client) => {
      const current = await loadLoanRow(body.id, client);
      if (current.status !== 'Active') {
        throw new ApiError(400, 'Only an Active loan can collect payments');
      }
      if (!current.savings_id) {
        throw new ApiError(400, 'Link a savings account before loan collection');
      }
      const savings = await loadSavingsAccount(client, current.savings_id);
      const schedulesResult = await client.query(
        `SELECT * FROM e_loan_schedules
          WHERE loan_account_id = $1
          ORDER BY installment_no
          FOR UPDATE`,
        [current.id],
      );
      const schedules = schedulesResult.rows;
      if (!schedules.length) throw new ApiError(400, 'Loan has no installment schedule');

      const remaining = schedules.reduce(
        (sum, row) =>
          sum +
          Math.max(0, Number(row.principal_due) - Number(row.principal_paid)) +
          Math.max(0, Number(row.profit_due) - Number(row.profit_paid)),
        0,
      );
      if (amount > roundMoney(remaining) + 0.0001) {
        throw new ApiError(
          400,
          `Payment exceeds remaining amount due (${roundMoney(remaining)})`,
        );
      }
      assertSavingsDebit(savings, amount, { label: 'Loan-linked savings account' });

      let left = amount;
      let principalTotal = 0;
      let profitTotal = 0;

      for (const schedule of schedules) {
        if (left <= 0) break;
        const profitRem = roundMoney(
          Math.max(0, Number(schedule.profit_due) - Number(schedule.profit_paid)),
        );
        const principalRem = roundMoney(
          Math.max(0, Number(schedule.principal_due) - Number(schedule.principal_paid)),
        );
        if (profitRem <= 0 && principalRem <= 0) continue;

        const profitAdd = roundMoney(Math.min(left, profitRem));
        left = roundMoney(left - profitAdd);
        const principalAdd = roundMoney(Math.min(left, principalRem));
        left = roundMoney(left - principalAdd);

        if (profitAdd <= 0 && principalAdd <= 0) continue;

        const principalPaid = roundMoney(Number(schedule.principal_paid) + principalAdd);
        const profitPaid = roundMoney(Number(schedule.profit_paid) + profitAdd);
        const fullyPaid =
          principalPaid >= roundMoney(schedule.principal_due) - 0.0001 &&
          profitPaid >= roundMoney(schedule.profit_due) - 0.0001;
        const overdue = schedule.due_date < today();
        const status = fullyPaid ? 'Paid' : overdue ? 'Overdue' : 'Partial';

        await client.query(
          `UPDATE e_loan_schedules
              SET principal_paid = $1, profit_paid = $2, paid_date = $3,
                  status = $4, updated_by = $5, updated_at = now()
            WHERE id = $6`,
          [
            principalPaid,
            profitPaid,
            date,
            status,
            body.user_id,
            schedule.id,
          ],
        );
        principalTotal = roundMoney(principalTotal + principalAdd);
        profitTotal = roundMoney(profitTotal + profitAdd);
      }

      if (left > 0.0001) {
        throw new ApiError(400, 'Payment could not be allocated to installments');
      }
      if (principalTotal <= 0 && profitTotal <= 0) {
        throw new ApiError(400, 'No installment was paid');
      }

      const income = await loadIncomeAccount(client, current.society_id);
      const incomePartyId = await ledgerParty(client, income, {
        branchId: current.branch_id,
        societyId: current.society_id,
        date,
      });
      const narration = body.narration || `Loan collection — ${current.loan_account_no}`;
      const lines = [
        {
          account_id: savings.ledger_account_id,
          party_id: savings.party_id,
          description: narration,
          debit: amount,
        },
      ];
      if (principalTotal > 0) {
        lines.push({
          account_id: current.chart_of_accounts_id,
          party_id: current.sub_ledger_id,
          description: narration,
          credit: principalTotal,
        });
      }
      if (profitTotal > 0) {
        lines.push({
          account_id: income.id,
          party_id: incomePartyId,
          description: narration,
          credit: profitTotal,
        });
      }

      await insertJournal(client, {
        societyId: current.society_id,
        branchId: current.branch_id,
        date,
        journalType: 'Receipt',
        sourceType: 'Loan',
        sourceId: current.id,
        narration,
        prefix: 'LNC',
        lines,
      });

      const outstanding = roundMoney(
        Math.max(0, Number(current.outstanding_principal) - principalTotal),
      );
      const unpaid = await client.query(
        `SELECT count(*)::int AS n FROM e_loan_schedules
          WHERE loan_account_id = $1
            AND (principal_paid < principal_due - 0.0001 OR profit_paid < profit_due - 0.0001)`,
        [current.id],
      );
      const closed = outstanding <= 0.0001 && unpaid.rows[0].n === 0;
      await client.query(
        `UPDATE c_loan_accounts
            SET outstanding_principal = $1,
                status = $2,
                updated_by = $3,
                updated_at = now()
          WHERE id = $4`,
        [
          closed ? 0 : outstanding,
          closed ? 'Closed' : 'Active',
          body.user_id,
          current.id,
        ],
      );
      await createNotification(client, {
        societyId: current.society_id,
        branchId: current.branch_id,
        userId: current.member_id,
        title: 'Loan payment collected',
        message: `${amount} was collected from savings account ${savings.savings_account_no} for loan ${current.loan_account_no}.`,
        category: 'Loan',
        entityType: 'Loan',
        entityId: current.id,
        createdBy: body.user_id,
      });
    });

    res.json({
      data: await loadLoanDetail(body.id),
      meta: { success: true, message: 'Loan payment collected', rows: 1 },
    });
  }),
);

loansAccountsRoutes.post(
  '/penalty',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.id) throw new ApiError(400, 'id is required');
    const amount = toAmount(body.amount, 'amount');
    const penaltyDate = assertValidDate(body.penalty_date || today(), 'penalty_date');

    const penaltyId = await withTransaction(async (client) => {
      const current = await loadLoanRow(body.id, client);
      if (!['Active', 'Closed', 'Defaulted'].includes(current.status)) {
        throw new ApiError(400, 'A penalty can be charged on an Active or Closed loan');
      }
      const income = await loadIncomeAccount(client, current.society_id);
      const incomePartyId = await ledgerParty(client, income, {
        branchId: current.branch_id,
        societyId: current.society_id,
        date: penaltyDate,
      });
      const narration =
        body.reason || `Late payment penalty — ${current.loan_account_no}`;

      const inserted = await client.query(
        `INSERT INTO e_loan_penalties
           (society_id, branch_id, loan_account_id, penalty_date, amount,
            paid_amount, reason, status, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,0,$6,'Pending',$7,$7)
         RETURNING id`,
        [
          current.society_id,
          current.branch_id,
          current.id,
          penaltyDate,
          amount,
          body.reason || null,
          body.user_id,
        ],
      );
      const penaltyId = inserted.rows[0].id;

      const entry = await insertJournal(client, {
        societyId: current.society_id,
        branchId: current.branch_id,
        date: penaltyDate,
        journalType: 'Journal',
        sourceType: 'Loan',
        sourceId: current.id,
        narration,
        prefix: 'LNP',
        lines: [
          {
            account_id: current.chart_of_accounts_id,
            party_id: current.sub_ledger_id,
            description: narration,
            debit: amount,
          },
          {
            account_id: income.id,
            party_id: incomePartyId,
            description: narration,
            credit: amount,
          },
        ],
      });

      await client.query(
        `UPDATE e_loan_penalties
            SET journal_entry_id = $1, updated_at = now()
          WHERE id = $2`,
        [entry.id, penaltyId],
      );
      return penaltyId;
    });

    res.status(201).json({
      data: await loadLoanDetail(body.id),
      meta: { success: true, message: 'Penalty posted', rows: 1, penalty_id: penaltyId },
    });
  }),
);

loansAccountsRoutes.post(
  '/penalty-pay',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    if (!body.penalty_id) throw new ApiError(400, 'penalty_id is required');
    if (!body.cash_account_id) throw new ApiError(400, 'cash_account_id is required');
    const date = assertValidDate(body.date || today(), 'date');

    const loanId = await withTransaction(async (client) => {
      const result = await client.query(
        `SELECT * FROM e_loan_penalties WHERE id = $1 FOR UPDATE`,
        [body.penalty_id],
      );
      const penalty = result.rows[0];
      if (!penalty) throw new ApiError(404, 'Penalty not found');
      if (!['Pending', 'Partial'].includes(penalty.status)) {
        throw new ApiError(400, 'Penalty is already paid or closed');
      }
      const loan = await loadLoanRow(penalty.loan_account_id, client);
      const remaining = roundMoney(Number(penalty.amount) - Number(penalty.paid_amount));
      const amount = body.amount !== undefined ? toAmount(body.amount, 'amount') : remaining;
      if (amount > remaining + 0.0001) {
        throw new ApiError(400, `Amount exceeds penalty balance (${remaining})`);
      }

      const cash = await loadCashAccount(client, body.cash_account_id);
      const cashPartyId = await ledgerParty(client, cash, {
        branchId: loan.branch_id,
        societyId: loan.society_id,
        date,
        sourceType: 'Cash',
      });
      const narration = body.narration || `Penalty payment — ${loan.loan_account_no}`;
      await insertJournal(client, {
        societyId: loan.society_id,
        branchId: loan.branch_id,
        date,
        journalType: 'Receipt',
        sourceType: 'Loan',
        sourceId: loan.id,
        narration,
        prefix: 'LNPY',
        lines: [
          {
            account_id: cash.id,
            party_id: cashPartyId,
            description: narration,
            debit: amount,
          },
          {
            account_id: loan.chart_of_accounts_id,
            party_id: loan.sub_ledger_id,
            description: narration,
            credit: amount,
          },
        ],
      });

      const paid = roundMoney(Number(penalty.paid_amount) + amount);
      await client.query(
        `UPDATE e_loan_penalties
            SET paid_amount = $1,
                status = $2,
                updated_by = $3,
                updated_at = now()
          WHERE id = $4`,
        [paid, paid >= Number(penalty.amount) - 0.0001 ? 'Paid' : 'Partial', body.user_id, penalty.id],
      );
      return loan.id;
    });

    res.json({
      data: await loadLoanDetail(loanId),
      meta: { success: true, message: 'Penalty payment collected', rows: 1 },
    });
  }),
);
