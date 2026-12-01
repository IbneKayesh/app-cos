'use strict';

const db = require('../../config/db');
const { nextNumber } = require('../numbering/number-sequence.service');
const { post } = require('../transactions/transaction.service');
const { ledgerId } = require('../accounting/journal.service');
const receiptService = require('../receipts/receipt.service');
const audit = require('../audit/audit.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

const FREQUENCIES = ['daily', 'weekly', 'monthly', 'half-yearly', 'yearly'];

function isoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function addPeriod(dateStr, frequency, times) {
  const date = new Date(`${dateStr}T00:00:00Z`);
  const steps = times;
  if (frequency === 'daily') date.setUTCDate(date.getUTCDate() + steps);
  else if (frequency === 'weekly') date.setUTCDate(date.getUTCDate() + steps * 7);
  else if (frequency === 'half-yearly') date.setUTCMonth(date.getUTCMonth() + steps * 6);
  else if (frequency === 'yearly') date.setUTCFullYear(date.getUTCFullYear() + steps);
  else date.setUTCMonth(date.getUTCMonth() + steps);
  return date.toISOString().slice(0, 10);
}

function installmentCount(frequency, durationMonths) {
  if (frequency === 'daily') return durationMonths * 30;
  if (frequency === 'weekly') return Math.ceil((durationMonths * 30) / 7);
  if (frequency === 'half-yearly') return Math.max(1, Math.round(durationMonths / 6));
  if (frequency === 'yearly') return Math.max(1, Math.round(durationMonths / 12));
  return durationMonths;
}

/** Simple-interest maturity estimate on the average balance (DPS convention). */
function expectedMaturity(installment, count, rate, durationMonths) {
  const principal = installment * count;
  const profit = (principal / 2) * rate * (durationMonths / 12);
  return Number((principal + profit).toFixed(2));
}

async function get(runner, societyId, dpsId) {
  const { rows } = await runner.query(
    `SELECT d.*, a.account_no, a.status AS account_status, a.ledger_account_id,
            m.id AS member_id, m.member_no, m.name_en AS member_name,
            p.name_en AS product_name,
            COALESCE((SELECT SUM(s.paid_amount) FROM dps_schedules s WHERE s.dps_account_id = d.id), 0) AS total_paid,
            COALESCE((SELECT COUNT(*) FROM dps_schedules s WHERE s.dps_account_id = d.id AND s.status <> 'paid'), 0) AS open_installments
       FROM dps_accounts d
       JOIN member_accounts a ON a.id = d.member_account_id
       JOIN members m ON m.id = a.member_id
       JOIN product_types p ON p.id = a.product_type_id
      WHERE d.id = $1 AND d.society_id = $2`,
    [dpsId, societyId]
  );
  if (!rows.length) throw notFound('DPS account not found');

  const { rows: schedules } = await runner.query(
    `SELECT id, installment_no, due_date, due_amount, paid_amount, paid_date, status
       FROM dps_schedules WHERE dps_account_id = $1 ORDER BY installment_no`,
    [dpsId]
  );

  return { ...rows[0], schedules };
}

async function list({ societyId, memberId = null, status = null }) {
  // Anything past its due date and not fully paid becomes overdue on read.
  await db.query(
    `UPDATE dps_schedules s SET status = 'overdue'
      WHERE s.society_id = $1 AND s.status = 'pending' AND s.due_date < CURRENT_DATE`,
    [societyId]
  );

  const { rows } = await db.query(
    `SELECT d.id, d.installment_amount, d.frequency, d.start_date, d.maturity_date, d.total_installments,
            d.expected_maturity_amount, d.status, a.account_no, a.id AS member_account_id,
            m.member_no, m.name_en AS member_name,
            COALESCE((SELECT SUM(s.paid_amount) FROM dps_schedules s WHERE s.dps_account_id = d.id), 0) AS total_paid,
            (SELECT MIN(s.due_date) FROM dps_schedules s WHERE s.dps_account_id = d.id AND s.status <> 'paid') AS next_due_date
       FROM dps_accounts d
       JOIN member_accounts a ON a.id = d.member_account_id
       JOIN members m ON m.id = a.member_id
      WHERE d.society_id = $1
        AND ($2::uuid IS NULL OR a.member_id = $2)
        AND ($3::text IS NULL OR d.status = $3)
      ORDER BY d.start_date DESC
      LIMIT 100`,
    [societyId, memberId, status]
  );
  return rows;
}

async function open(client, ctx, input) {
  if (!FREQUENCIES.includes(input.frequency)) {
    throw unprocessable(`frequency must be one of ${FREQUENCIES.join(', ')}`);
  }
  const installment = Number(input.installmentAmount);
  const durationMonths = Number(input.durationMonths || 12);
  if (!(installment > 0)) throw unprocessable('installmentAmount must be greater than zero');
  if (!(durationMonths > 0)) throw unprocessable('durationMonths must be greater than zero');

  const { rows: members } = await client.query(
    'SELECT id, status, branch_id, name_en FROM members WHERE id = $1 AND society_id = $2',
    [input.memberId, ctx.societyId]
  );
  const member = members[0];
  if (!member) throw notFound('Member not found');
  if (member.status !== 'active') throw conflict('DPS accounts can only be opened for active members');

  const { rows: products } = await client.query(
    `SELECT id, name_en, is_active, product_category FROM product_types WHERE id = $1 AND society_id = $2`,
    [input.productTypeId, ctx.societyId]
  );
  const product = products[0];
  if (!product) throw notFound('Product not found');
  if (!product.is_active) throw conflict('Product is inactive');
  if (product.product_category !== 'DPS') throw unprocessable('Selected product is not a DPS product');

  const { rows: rules } = await client.query(
    `SELECT rate, calculation_method, minimum_amount, maximum_amount, minimum_duration, maximum_duration
       FROM product_rules
      WHERE product_type_id = $1 AND society_id = $2 AND status = 'active'
      ORDER BY effective_from DESC LIMIT 1`,
    [product.id, ctx.societyId]
  );
  const rule = rules[0];
  if (rule) {
    if (installment < Number(rule.minimum_amount)) {
      throw unprocessable(`Installment is below the product minimum of ${rule.minimum_amount}`);
    }
    if (Number(rule.maximum_amount) > 0 && installment > Number(rule.maximum_amount)) {
      throw unprocessable(`Installment exceeds the product maximum of ${rule.maximum_amount}`);
    }
    if (durationMonths < Number(rule.minimum_duration) || durationMonths > Number(rule.maximum_duration)) {
      throw unprocessable(
        `Duration must be between ${rule.minimum_duration} and ${rule.maximum_duration} months`
      );
    }
  }

  const rate = Number(input.profitRate ?? rule?.rate ?? 0);
  const count = installmentCount(input.frequency, durationMonths);
  const startDate = input.startDate || isoDate(Date.now());
  const maturityDate = addPeriod(startDate, input.frequency, count);
  const branchId = member.branch_id || ctx.branchId;
  const accountNo = await nextNumber(client, { societyId: ctx.societyId, documentType: 'DPS' });
  const ledger = await ledgerId(client, ctx.societyId, '2110');

  const { rows: accounts } = await client.query(
    `INSERT INTO member_accounts (society_id, branch_id, member_id, product_type_id, account_no, account_name,
       opening_date, status, ledger_account_id, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'active',$8,$9) RETURNING *`,
    [
      ctx.societyId, branchId, member.id, product.id, accountNo,
      `${member.name_en} - ${product.name_en}`, startDate, ledger, ctx.userId,
    ]
  );
  const account = accounts[0];

  const { rows: dpsRows } = await client.query(
    `INSERT INTO dps_accounts (society_id, branch_id, member_account_id, installment_amount, frequency,
       start_date, maturity_date, duration, duration_unit, total_installments, profit_rate,
       calculation_method, expected_maturity_amount, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'months',$9,$10,$11,$12,'active') RETURNING *`,
    [
      ctx.societyId, branchId, account.id, installment, input.frequency, startDate, maturityDate,
      durationMonths, count, rate, input.calculationMethod || rule?.calculation_method || 'flat',
      expectedMaturity(installment, count, rate, durationMonths),
    ]
  );
  const dps = dpsRows[0];

  for (let i = 1; i <= count; i += 1) {
    await client.query(
      `INSERT INTO dps_schedules (society_id, dps_account_id, installment_no, due_date, due_amount,
         paid_amount, status)
       VALUES ($1,$2,$3,$4,$5,0,'pending')`,
      [ctx.societyId, dps.id, i, addPeriod(startDate, input.frequency, i), installment]
    );
  }

  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'none','active','DPS account opened',$3,now())`,
    [ctx.societyId, account.id, ctx.userId]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId,
    userId: ctx.userId,
    action: 'dps.opened',
    module: 'dps',
    tableName: 'dps_accounts',
    recordId: dps.id,
    newValues: { account_no: accountNo, installment, installments: count, rate },
    ip: ctx.ip,
  });

  return get(client, ctx.societyId, dps.id);
}

/** Collects one installment (full or partial) and issues a receipt. */
async function collect(client, ctx, dpsId, { amount, paymentMethodId = null, scheduleId = null, narration }) {
  const { rows } = await client.query(
    `SELECT d.*, a.account_no, a.ledger_account_id, a.member_id, a.branch_id, a.status AS account_status
       FROM dps_accounts d
       JOIN member_accounts a ON a.id = d.member_account_id
      WHERE d.id = $1 AND d.society_id = $2
      FOR UPDATE OF d`,
    [dpsId, ctx.societyId]
  );
  const dps = rows[0];
  if (!dps) throw notFound('DPS account not found');
  if (dps.account_status !== 'active') throw conflict(`DPS account is ${dps.account_status}`);

  const { rows: schedules } = await client.query(
    `SELECT * FROM dps_schedules
      WHERE dps_account_id = $1 AND ($2::uuid IS NULL OR id = $2) AND status <> 'paid'
      ORDER BY installment_no LIMIT 1
      FOR UPDATE`,
    [dpsId, scheduleId]
  );
  const schedule = schedules[0];
  if (!schedule) throw conflict('All installments are already paid');

  const remaining = Number(schedule.due_amount) - Number(schedule.paid_amount);
  const value = Number(amount ?? remaining);
  if (!(value > 0)) throw unprocessable('amount must be greater than zero');
  if (value > remaining + 0.004) {
    throw unprocessable(`Amount exceeds the installment balance of ${remaining.toFixed(2)}`);
  }

  const paid = Number(schedule.paid_amount) + value;
  const status = paid >= Number(schedule.due_amount) - 0.004 ? 'paid' : 'partial';

  await client.query(
    `UPDATE dps_schedules SET paid_amount = $1, paid_date = $2, status = $3 WHERE id = $4`,
    [paid, isoDate(Date.now()), status, schedule.id]
  );

  const cash = await cashLedger(client, ctx.societyId, paymentMethodId);
  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: dps.branch_id,
    userId: ctx.userId,
    transactionType: 'dps_installment',
    referenceType: 'dps_account',
    referenceId: dps.id,
    memberId: dps.member_id,
    paymentMethodId,
    amount: value,
    narration: narration || `DPS installment ${schedule.installment_no} for ${dps.account_no}`,
    journalType: 'receipt',
    lines: [
      { accountId: cash, debit: value, credit: 0, description: 'Cash/bank received' },
      {
        accountId: dps.ledger_account_id,
        debit: 0,
        credit: value,
        memberId: dps.member_id,
        description: 'DPS installment',
      },
    ],
    details: [
      { memberAccountId: dps.member_account_id, debitAmount: 0, creditAmount: value, description: 'DPS installment' },
    ],
    ip: ctx.ip,
  });

  const receipt = await receiptService.create(client, {
    societyId: ctx.societyId,
    branchId: dps.branch_id,
    userId: ctx.userId,
    transactionId: result.transaction.id,
    memberId: dps.member_id,
    amount: value,
    paymentMethodId,
    receiptType: 'dps',
  });

  return { ...result, receipt, schedule: { ...schedule, paid_amount: paid, status } };
}

/**
 * Maturity settlement: pays principal + profit back in cash and closes the
 * DPS account. Requires dps:approve, so calculation and approval are one step.
 */
async function settleMaturity(client, ctx, dpsId) {
  const { rows } = await client.query(
    `SELECT d.*, a.id AS account_id, a.account_no, a.ledger_account_id, a.member_id, a.branch_id,
            a.status AS account_status
       FROM dps_accounts d
       JOIN member_accounts a ON a.id = d.member_account_id
      WHERE d.id = $1 AND d.society_id = $2
      FOR UPDATE OF d`,
    [dpsId, ctx.societyId]
  );
  const dps = rows[0];
  if (!dps) throw notFound('DPS account not found');
  if (dps.account_status !== 'active') throw conflict(`DPS account is ${dps.account_status}`);
  if (new Date(dps.maturity_date) > new Date()) {
    throw unprocessable(`DPS matures on ${dps.maturity_date}`);
  }

  const { rows: paidRows } = await client.query(
    'SELECT COALESCE(SUM(paid_amount), 0) AS total FROM dps_schedules WHERE dps_account_id = $1',
    [dps.id]
  );
  const principal = Number(paidRows[0].total);
  if (!(principal > 0)) throw unprocessable('Nothing has been deposited on this DPS');

  const months = Math.max(
    1,
    Math.round((new Date(dps.maturity_date) - new Date(dps.start_date)) / (86400000 * 30))
  );
  const profit = Number(((principal / 2) * Number(dps.profit_rate) * (months / 12)).toFixed(4));
  const maturityAmount = Number((principal + profit).toFixed(4));

  const { rows: calcRows } = await client.query(
    `INSERT INTO dps_maturity_calculations (society_id, dps_account_id, principal_amount, calculated_profit,
       deductions, maturity_amount, status, approved_by)
     VALUES ($1,$2,$3,$4,0,$5,'paid',$6) RETURNING *`,
    [ctx.societyId, dps.id, principal, profit, maturityAmount, ctx.userId]
  );
  const calculation = calcRows[0];

  const cash = await ledgerId(client, ctx.societyId, '1100');
  const profitLedger = await ledgerId(client, ctx.societyId, '5500');

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: dps.branch_id,
    userId: ctx.userId,
    transactionType: 'dps_maturity',
    referenceType: 'dps_maturity_calculation',
    referenceId: calculation.id,
    memberId: dps.member_id,
    amount: maturityAmount,
    narration: `DPS maturity ${dps.account_no}`,
    journalType: 'payment',
    lines: [
      {
        accountId: dps.ledger_account_id,
        debit: principal,
        credit: 0,
        memberId: dps.member_id,
        description: 'DPS principal returned',
      },
      { accountId: profitLedger, debit: profit, credit: 0, description: 'DPS profit' },
      { accountId: cash, debit: 0, credit: maturityAmount, description: 'Cash paid on maturity' },
    ],
    details: [
      {
        memberAccountId: dps.account_id,
        debitAmount: principal,
        creditAmount: 0,
        description: 'DPS maturity principal',
      },
    ],
    ip: ctx.ip,
  });

  await client.query("UPDATE dps_accounts SET status = 'matured' WHERE id = $1", [dps.id]);
  await client.query("UPDATE member_accounts SET status = 'closed', closing_date = CURRENT_DATE WHERE id = $1", [
    dps.account_id,
  ]);
  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'active','closed','DPS matured',$3,now())`,
    [ctx.societyId, dps.account_id, ctx.userId]
  );

  return { ...result, calculation, maturityAmount, principal, profit };
}

async function cashLedger(client, societyId, paymentMethodId) {
  let code = '1100';
  if (paymentMethodId) {
    const { rows } = await client.query(
      'SELECT code FROM payment_methods WHERE id = $1 AND society_id = $2',
      [paymentMethodId, societyId]
    );
    if (rows[0]?.code && rows[0].code !== 'CASH') code = '1110';
  }
  return ledgerId(client, societyId, code);
}

module.exports = { open, collect, get, list, settleMaturity };
