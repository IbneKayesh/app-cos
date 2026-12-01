'use strict';

const db = require('../../config/db');
const { nextNumber } = require('../numbering/number-sequence.service');
const { post } = require('../transactions/transaction.service');
const { ledgerId } = require('../accounting/journal.service');
const audit = require('../audit/audit.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

const PAYOUTS = ['at_maturity', 'monthly', 'quarterly'];

function isoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function addMonths(dateStr, months) {
  const date = new Date(`${dateStr}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

function monthDiff(from, to) {
  const a = new Date(from);
  const b = new Date(to);
  return Math.max(0, (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()));
}

/** Simple-interest profit for a slice of the term. */
function profitFor(principal, rate, months) {
  return Number(((principal * rate * months) / 12).toFixed(4));
}

function buildSchedule(principal, rate, startDate, maturityDate, payoutFrequency) {
  if (payoutFrequency === 'at_maturity') {
    return [
      {
        periodStart: startDate,
        periodEnd: maturityDate,
        profit: profitFor(principal, rate, monthDiff(startDate, maturityDate)),
      },
    ];
  }

  const step = payoutFrequency === 'quarterly' ? 3 : 1;
  const rows = [];
  let cursor = startDate;
  while (new Date(cursor) < new Date(maturityDate)) {
    const next = addMonths(cursor, step);
    const end = new Date(next) > new Date(maturityDate) ? maturityDate : next;
    rows.push({
      periodStart: cursor,
      periodEnd: end,
      profit: profitFor(principal, rate, monthDiff(cursor, end)),
    });
    cursor = end;
  }
  return rows;
}

async function get(runner, societyId, fdrId) {
  const { rows } = await runner.query(
    `SELECT f.*, a.account_no, a.status AS account_status, a.ledger_account_id, a.member_id,
            m.member_no, m.name_en AS member_name, p.name_en AS product_name,
            COALESCE((SELECT SUM(s.profit_amount) FROM fdr_profit_schedules s
                       WHERE s.fdr_account_id = f.id AND s.status = 'paid'), 0) AS paid_profit,
            COALESCE((SELECT SUM(s.profit_amount) FROM fdr_profit_schedules s
                       WHERE s.fdr_account_id = f.id AND s.status = 'pending'), 0) AS pending_profit
       FROM fdr_accounts f
       JOIN member_accounts a ON a.id = f.member_account_id
       JOIN members m ON m.id = a.member_id
       JOIN product_types p ON p.id = a.product_type_id
      WHERE f.id = $1 AND f.society_id = $2`,
    [fdrId, societyId]
  );
  if (!rows.length) throw notFound('FDR account not found');

  const { rows: schedules } = await runner.query(
    `SELECT id, period_start, period_end, principal_amount, profit_amount, payment_date, status
       FROM fdr_profit_schedules WHERE fdr_account_id = $1 ORDER BY period_start`,
    [fdrId]
  );

  return { ...rows[0], schedules };
}

async function list({ societyId, memberId = null, status = null }) {
  const { rows } = await db.query(
    `SELECT f.id, f.principal_amount, f.profit_rate, f.start_date, f.maturity_date, f.payout_frequency,
            f.expected_maturity_amount, f.auto_renew, f.status, a.account_no, a.id AS member_account_id,
            m.member_no, m.name_en AS member_name,
            (SELECT MIN(s.period_end) FROM fdr_profit_schedules s
              WHERE s.fdr_account_id = f.id AND s.status = 'pending') AS next_payout_date
       FROM fdr_accounts f
       JOIN member_accounts a ON a.id = f.member_account_id
       JOIN members m ON m.id = a.member_id
      WHERE f.society_id = $1
        AND ($2::uuid IS NULL OR a.member_id = $2)
        AND ($3::text IS NULL OR f.status = $3)
      ORDER BY f.start_date DESC
      LIMIT 100`,
    [societyId, memberId, status]
  );
  return rows;
}

/** Creates the member account, FDR row and profit schedule without moving cash. */
async function createAccount(client, ctx, input) {
  const { member, product, rule } = await validate(client, ctx, input);
  const months = Number(input.durationMonths);
  const startDate = input.startDate || isoDate(Date.now());
  const maturityDate = addMonths(startDate, months);
  const principal = Number(input.principalAmount);
  const rate = Number(input.profitRate ?? rule?.rate ?? 0);
  const payoutFrequency = input.payoutFrequency || 'at_maturity';

  const accountNo = await nextNumber(client, { societyId: ctx.societyId, documentType: 'FDR' });
  const ledger = await ledgerId(client, ctx.societyId, '2120');

  const { rows: accounts } = await client.query(
    `INSERT INTO member_accounts (society_id, branch_id, member_id, product_type_id, account_no, account_name,
       opening_date, status, ledger_account_id, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'active',$8,$9) RETURNING *`,
    [
      ctx.societyId, member.branch_id, member.id, product.id, accountNo,
      `${member.name_en} - ${product.name_en}`, startDate, ledger, ctx.userId,
    ]
  );
  const account = accounts[0];

  const rows = buildSchedule(principal, rate, startDate, maturityDate, payoutFrequency);
  const expected = Number((principal + rows.reduce((sum, row) => sum + row.profit, 0)).toFixed(4));

  const { rows: fdrRows } = await client.query(
    `INSERT INTO fdr_accounts (society_id, branch_id, member_account_id, principal_amount, profit_rate,
       start_date, maturity_date, duration, duration_unit, calculation_method, compounding_frequency,
       payout_frequency, expected_maturity_amount, auto_renew, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'months','simple',$9,$10,$11,$12,'active') RETURNING *`,
    [
      ctx.societyId, member.branch_id, account.id, principal, rate, startDate, maturityDate, months,
      input.compoundingFrequency || 'quarterly', payoutFrequency, expected, Boolean(input.autoRenew),
    ]
  );
  const fdr = fdrRows[0];

  for (const row of rows) {
    await client.query(
      `INSERT INTO fdr_profit_schedules (society_id, fdr_account_id, period_start, period_end,
         principal_amount, profit_amount, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending')`,
      [ctx.societyId, fdr.id, row.periodStart, row.periodEnd, principal, row.profit]
    );
  }

  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'none','active','FDR account opened',$3,now())`,
    [ctx.societyId, account.id, ctx.userId]
  );

  return { fdr, account, expected };
}

async function validate(client, ctx, input) {
  const { rows: members } = await client.query(
    'SELECT id, status, branch_id, name_en FROM members WHERE id = $1 AND society_id = $2',
    [input.memberId, ctx.societyId]
  );
  const member = members[0];
  if (!member) throw notFound('Member not found');
  if (member.status !== 'active') throw conflict('FDR accounts can only be opened for active members');

  const { rows: products } = await client.query(
    'SELECT id, name_en, is_active, product_category FROM product_types WHERE id = $1 AND society_id = $2',
    [input.productTypeId, ctx.societyId]
  );
  const product = products[0];
  if (!product) throw notFound('Product not found');
  if (!product.is_active) throw conflict('Product is inactive');
  if (product.product_category !== 'FDR') throw unprocessable('Selected product is not an FDR product');

  const { rows: rules } = await client.query(
    `SELECT rate, minimum_amount, maximum_amount, minimum_duration, maximum_duration
       FROM product_rules
      WHERE product_type_id = $1 AND society_id = $2 AND status = 'active'
      ORDER BY effective_from DESC LIMIT 1`,
    [product.id, ctx.societyId]
  );
  const rule = rules[0];
  const principal = Number(input.principalAmount);
  const months = Number(input.durationMonths);

  if (!(principal > 0)) throw unprocessable('principalAmount must be greater than zero');
  if (!(months > 0)) throw unprocessable('durationMonths must be greater than zero');
  if (input.payoutFrequency && !PAYOUTS.includes(input.payoutFrequency)) {
    throw unprocessable(`payoutFrequency must be one of ${PAYOUTS.join(', ')}`);
  }
  if (rule) {
    if (principal < Number(rule.minimum_amount)) {
      throw unprocessable(`Principal is below the product minimum of ${rule.minimum_amount}`);
    }
    if (Number(rule.maximum_amount) > 0 && principal > Number(rule.maximum_amount)) {
      throw unprocessable(`Principal exceeds the product maximum of ${rule.maximum_amount}`);
    }
    if (months < Number(rule.minimum_duration) || months > Number(rule.maximum_duration)) {
      throw unprocessable(`Duration must be between ${rule.minimum_duration} and ${rule.maximum_duration} months`);
    }
  }

  return { member, product, rule };
}

/** Opens an FDR and moves the principal from cash into the FDR liability. */
async function open(client, ctx, input) {
  const { fdr, account, expected } = await createAccount(client, ctx, input);
  const principal = Number(fdr.principal_amount);
  const cash = await ledgerId(client, ctx.societyId, '1100');

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionType: 'fdr_deposit',
    referenceType: 'fdr_account',
    referenceId: fdr.id,
    memberId: account.member_id,
    amount: principal,
    narration: `FDR opened ${account.account_no}`,
    journalType: 'receipt',
    lines: [
      { accountId: cash, debit: principal, credit: 0, description: 'Cash received' },
      {
        accountId: account.ledger_account_id,
        debit: 0,
        credit: principal,
        memberId: account.member_id,
        description: 'FDR principal',
      },
    ],
    details: [
      { memberAccountId: account.id, debitAmount: 0, creditAmount: principal, description: 'FDR deposit' },
    ],
    ip: ctx.ip,
  });

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    action: 'fdr.opened',
    module: 'fdr',
    tableName: 'fdr_accounts',
    recordId: fdr.id,
    newValues: { account_no: account.account_no, principal, expected },
    ip: ctx.ip,
  });

  return { ...(await get(client, ctx.societyId, fdr.id)), transaction: result.transaction };
}

async function payProfit(client, ctx, fdrId, { scheduleId = null } = {}) {
  const { rows } = await client.query(
    `SELECT f.*, a.ledger_account_id, a.member_id, a.branch_id, a.account_no, a.status AS account_status
       FROM fdr_accounts f JOIN member_accounts a ON a.id = f.member_account_id
      WHERE f.id = $1 AND f.society_id = $2 FOR UPDATE OF f`,
    [fdrId, ctx.societyId]
  );
  const fdr = rows[0];
  if (!fdr) throw notFound('FDR account not found');
  if (!['active', 'matured'].includes(fdr.status)) throw conflict(`FDR is ${fdr.status}`);

  const { rows: schedules } = await client.query(
    `SELECT * FROM fdr_profit_schedules
      WHERE fdr_account_id = $1 AND ($2::uuid IS NULL OR id = $2) AND status = 'pending'
      ORDER BY period_start LIMIT 1 FOR UPDATE`,
    [fdrId, scheduleId]
  );
  const schedule = schedules[0];
  if (!schedule) throw conflict('No pending profit payout on this FDR');

  const amount = Number(schedule.profit_amount);
  const cash = await ledgerId(client, ctx.societyId, '1100');
  const expense = await ledgerId(client, ctx.societyId, '5500');

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: fdr.branch_id,
    userId: ctx.userId,
    transactionType: 'fdr_profit',
    referenceType: 'fdr_profit_schedule',
    referenceId: schedule.id,
    memberId: fdr.member_id,
    amount,
    narration: `FDR profit ${fdr.account_no} to ${schedule.period_end}`,
    journalType: 'payment',
    lines: [
      { accountId: expense, debit: amount, credit: 0, description: 'FDR profit expense' },
      { accountId: cash, debit: 0, credit: amount, description: 'Profit paid in cash' },
    ],
    details: [],
    ip: ctx.ip,
  });

  await client.query(
    `UPDATE fdr_profit_schedules SET status = 'paid', payment_date = CURRENT_DATE WHERE id = $1`,
    [schedule.id]
  );

  return { ...result, schedule: { ...schedule, status: 'paid' } };
}

async function renew(client, ctx, fdrId, { durationMonths, profitRate } = {}) {
  const current = await get(client, ctx.societyId, fdrId);
  if (current.status !== 'active') throw conflict(`FDR is ${current.status}`);
  if (new Date(current.maturity_date) > new Date()) {
    throw unprocessable(`FDR matures on ${current.maturity_date}; renew only at maturity`);
  }

  const paid = Number(current.paid_profit);
  const pending = Number(current.pending_profit);
  const previousAmount = Number((Number(current.principal_amount) + paid + pending).toFixed(4));
  const months = Number(durationMonths || current.duration || 12);
  const rate = Number(profitRate ?? current.profit_rate);

  const created = await createAccount(client, ctx, {
    memberId: current.member_id,
    productTypeId: current.product_type_id,
    principalAmount: previousAmount,
    durationMonths: months,
    profitRate: rate,
    payoutFrequency: current.payout_frequency,
  });

  await client.query("UPDATE fdr_accounts SET status = 'renewed' WHERE id = $1", [fdrId]);
  await client.query("UPDATE member_accounts SET status = 'closed', closing_date = CURRENT_DATE WHERE id = $1", [
    current.member_account_id,
  ]);
  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'active','closed','FDR renewed',$3,now())`,
    [ctx.societyId, current.member_account_id, ctx.userId]
  );

  await client.query(
    `INSERT INTO fdr_renewals (society_id, fdr_account_id, new_account_id, previous_maturity_amount,
       renewed_principal, new_profit_rate, new_maturity_date, approved_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      ctx.societyId, fdrId, created.fdr.id, previousAmount, Number(created.fdr.principal_amount),
      rate, created.fdr.maturity_date, ctx.userId,
    ]
  );

  return get(client, ctx.societyId, created.fdr.id);
}

async function withdraw(client, ctx, fdrId, { reason } = {}) {
  const { rows } = await client.query(
    `SELECT f.*, a.ledger_account_id, a.member_id, a.branch_id, a.account_no, a.status AS account_status,
            a.id AS member_account_id
       FROM fdr_accounts f JOIN member_accounts a ON a.id = f.member_account_id
      WHERE f.id = $1 AND f.society_id = $2 FOR UPDATE OF f`,
    [fdrId, ctx.societyId]
  );
  const fdr = rows[0];
  if (!fdr) throw notFound('FDR account not found');
  if (fdr.status !== 'active') throw conflict(`FDR is ${fdr.status}`);

  const daysHeld = Math.max(
    1,
    Math.round((Date.now() - new Date(fdr.start_date).getTime()) / 86400000)
  );
  const early = new Date(fdr.maturity_date) > new Date();
  const principal = Number(fdr.principal_amount);
  const accrued = Number(((principal * Number(fdr.profit_rate) * daysHeld) / 365).toFixed(4));
  const penaltyRate = early ? 0.01 : 0;
  const penalty = Number((principal * penaltyRate).toFixed(4));
  const total = Number((principal + accrued - penalty).toFixed(4));

  const cash = await ledgerId(client, ctx.societyId, '1100');
  const profitExpense = await ledgerId(client, ctx.societyId, '5500');
  const penaltyIncome = await ledgerId(client, ctx.societyId, '4300');

  const lines = [
    { accountId: fdr.ledger_account_id, debit: principal, credit: 0, description: 'FDR principal returned' },
    { accountId: cash, debit: 0, credit: total, description: 'Cash paid on withdrawal' },
  ];
  if (accrued > 0) lines.push({ accountId: profitExpense, debit: accrued, credit: 0, description: 'Accrued FDR profit' });
  if (penalty > 0) lines.push({ accountId: penaltyIncome, debit: 0, credit: penalty, description: 'Early withdrawal penalty' });

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: fdr.branch_id,
    userId: ctx.userId,
    transactionType: 'fdr_withdrawal',
    referenceType: 'fdr_account',
    referenceId: fdr.id,
    memberId: fdr.member_id,
    amount: total,
    narration: `FDR withdrawal ${fdr.account_no}${reason ? `: ${reason}` : ''}`,
    journalType: 'payment',
    lines,
    details: [
      {
        memberAccountId: fdr.member_account_id,
        debitAmount: principal,
        creditAmount: 0,
        description: 'FDR withdrawal',
      },
    ],
    ip: ctx.ip,
  });

  const { rows: withdrawalRows } = await client.query(
    `INSERT INTO fdr_withdrawals (society_id, fdr_account_id, withdrawal_date, principal_amount, profit_amount,
       penalty_amount, total_amount, journal_entry_id, approved_by, status)
     VALUES ($1,$2,CURRENT_DATE,$3,$4,$5,$6,$7,$8,'paid') RETURNING *`,
    [ctx.societyId, fdr.id, principal, accrued, penalty, total, result.journal.id, ctx.userId]
  );

  await client.query("UPDATE fdr_accounts SET status = 'closed' WHERE id = $1 AND status = 'active'", [fdr.id]);
  await client.query("UPDATE member_accounts SET status = 'closed', closing_date = CURRENT_DATE WHERE id = $1", [
    fdr.member_account_id,
  ]);
  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'active','closed','FDR withdrawn',$3,now())`,
    [ctx.societyId, fdr.member_account_id, ctx.userId]
  );

  return { ...result, withdrawal: withdrawalRows[0], principal, profit: accrued, penalty, total };
}

module.exports = { open, list, get, payProfit, renew, withdraw };
