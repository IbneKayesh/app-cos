'use strict';

const db = require('../../config/db');
const { post } = require('../transactions/transaction.service');
const receiptService = require('../receipts/receipt.service');
const { ledgerId } = require('../accounting/journal.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

async function loadAccount(client, societyId, accountId) {
  const { rows } = await client.query(
    `SELECT a.*, s.minimum_balance, p.product_category
       FROM member_accounts a
       JOIN product_types p ON p.id = a.product_type_id
       LEFT JOIN savings_accounts s ON s.member_account_id = a.id
      WHERE a.id = $1 AND a.society_id = $2
      FOR UPDATE OF a`,
    [accountId, societyId]
  );
  const account = rows[0];
  if (!account) throw notFound('Account not found');
  if (account.product_category !== 'SAVINGS') {
    throw unprocessable(`Only savings accounts accept deposits yet (${account.product_category})`);
  }
  if (account.status !== 'active') throw conflict(`Account is ${account.status}`);
  return account;
}

/** Cash counter ledger for cash, bank ledger for anything with a reference. */
async function cashLedgerId(client, societyId, paymentMethodId) {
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

async function balanceOf(client, accountId) {
  const { rows } = await client.query(
    'SELECT balance FROM member_account_balances WHERE member_account_id = $1',
    [accountId]
  );
  return Number(rows[0]?.balance ?? 0);
}

async function deposit(client, ctx, accountId, { amount, paymentMethodId = null, narration }) {
  const value = Number(amount);
  if (!(value > 0)) throw unprocessable('amount must be greater than zero');

  const account = await loadAccount(client, ctx.societyId, accountId);
  const [cash, savings] = await Promise.all([
    cashLedgerId(client, ctx.societyId, paymentMethodId),
    account.ledger_account_id
      ? Promise.resolve(account.ledger_account_id)
      : ledgerId(client, ctx.societyId, '2100'),
  ]);

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionType: 'deposit',
    referenceType: 'member_account',
    referenceId: account.id,
    memberId: account.member_id,
    paymentMethodId,
    amount: value,
    narration: narration || `Savings deposit to ${account.account_no}`,
    journalType: 'receipt',
    lines: [
      { accountId: cash, debit: value, credit: 0, description: 'Cash/bank received' },
      {
        accountId: savings,
        debit: 0,
        credit: value,
        memberId: account.member_id,
        description: 'Member savings deposit',
      },
    ],
    details: [
      { memberAccountId: account.id, debitAmount: 0, creditAmount: value, description: 'Savings deposit' },
    ],
    ip: ctx.ip,
  });

  const receipt = await receiptService.create(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionId: result.transaction.id,
    memberId: account.member_id,
    amount: value,
    paymentMethodId,
    receiptType: 'deposit',
  });

  return { ...result, receipt, balance: await balanceOf(client, account.id) };
}

async function withdraw(client, ctx, accountId, { amount, paymentMethodId = null, narration }) {
  const value = Number(amount);
  if (!(value > 0)) throw unprocessable('amount must be greater than zero');

  const account = await loadAccount(client, ctx.societyId, accountId);
  const balance = await balanceOf(client, account.id);
  const minimum = Number(account.minimum_balance ?? 0);

  if (balance - value < minimum) {
    throw unprocessable(
      `Insufficient balance: ${balance.toFixed(2)} available, ${minimum.toFixed(2)} must remain`
    );
  }

  const [cash, savings] = await Promise.all([
    cashLedgerId(client, ctx.societyId, paymentMethodId),
    account.ledger_account_id
      ? Promise.resolve(account.ledger_account_id)
      : ledgerId(client, ctx.societyId, '2100'),
  ]);

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionType: 'withdrawal',
    referenceType: 'member_account',
    referenceId: account.id,
    memberId: account.member_id,
    paymentMethodId,
    amount: value,
    narration: narration || `Savings withdrawal from ${account.account_no}`,
    journalType: 'payment',
    lines: [
      {
        accountId: savings,
        debit: value,
        credit: 0,
        memberId: account.member_id,
        description: 'Member savings withdrawal',
      },
      { accountId: cash, debit: 0, credit: value, description: 'Cash/bank paid' },
    ],
    details: [
      { memberAccountId: account.id, debitAmount: value, creditAmount: 0, description: 'Savings withdrawal' },
    ],
    ip: ctx.ip,
  });

  const receipt = await receiptService.create(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionId: result.transaction.id,
    memberId: account.member_id,
    amount: value,
    paymentMethodId,
    receiptType: 'withdrawal',
  });

  return { ...result, receipt, balance: await balanceOf(client, account.id) };
}

/**
 * Calculates profit for a period on the eligible (posted) balance and stores a
 * draft row. Posting is a separate, permissioned step.
 */
async function calculateProfit(client, ctx, accountId, { periodStart, periodEnd } = {}) {
  const account = await loadAccount(client, ctx.societyId, accountId);
  const balance = await balanceOf(client, account.id);
  if (!(balance > 0)) throw unprocessable('No eligible balance to calculate profit on');

  const start = periodStart || isoDate(account.last_profit_calculation_date || account.opening_date);
  const end = periodEnd || isoDate(new Date());
  if (new Date(end) <= new Date(start)) throw unprocessable('periodEnd must be after periodStart');

  const days = Math.round((new Date(end) - new Date(start)) / 86400000);
  const rate = Number(account.profit_rate ?? 0);
  const profit = Number(((balance * rate * days) / 365).toFixed(4));
  if (!(profit > 0)) throw unprocessable('Calculated profit is zero; check the rate and period');

  const { rows } = await client.query(
    `INSERT INTO savings_profit_calculations (society_id, savings_account_id, calculation_period_start,
       calculation_period_end, eligible_balance, applicable_rate, calculated_profit, approved_profit, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$7,'draft') RETURNING *`,
    [ctx.societyId, account.id, start, end, balance, rate, profit]
  );

  return rows[0];
}

/** Posts an approved calculation: profit expense against the member's liability. */
async function postProfit(client, ctx, accountId, calculationId) {
  const account = await loadAccount(client, ctx.societyId, accountId);
  const { rows } = await client.query(
    `SELECT * FROM savings_profit_calculations
      WHERE id = $1 AND savings_account_id = $2 AND society_id = $3 FOR UPDATE`,
    [calculationId, account.id, ctx.societyId]
  );
  const calculation = rows[0];
  if (!calculation) throw notFound('Profit calculation not found');
  if (calculation.status !== 'draft') throw conflict(`Calculation is ${calculation.status}`);

  const amount = Number(calculation.approved_profit ?? calculation.calculated_profit);
  const cashBuffer = await ledgerId(client, ctx.societyId, '5500');
  const savingsLedger = account.ledger_account_id || (await ledgerId(client, ctx.societyId, '2100'));

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionType: 'savings_profit',
    referenceType: 'savings_profit_calculation',
    referenceId: calculation.id,
    memberId: account.member_id,
    amount,
    narration: `Savings profit ${calculation.calculation_period_start} to ${calculation.calculation_period_end}`,
    journalType: 'journal',
    lines: [
      { accountId: cashBuffer, debit: amount, credit: 0, description: 'Profit paid on member deposits' },
      {
        accountId: savingsLedger,
        debit: 0,
        credit: amount,
        memberId: account.member_id,
        description: 'Savings profit credited',
      },
    ],
    details: [
      {
        memberAccountId: account.id,
        debitAmount: 0,
        creditAmount: amount,
        description: 'Savings profit',
      },
    ],
    ip: ctx.ip,
  });

  await client.query(
    `UPDATE savings_profit_calculations
        SET status = 'posted', journal_entry_id = $1, approved_profit = $2
      WHERE id = $3`,
    [result.journal.id, amount, calculation.id]
  );
  await client.query(
    'UPDATE savings_accounts SET last_profit_calculation_date = $1 WHERE member_account_id = $2',
    [calculation.calculation_period_end, account.id]
  );

  return { ...result, calculation: { ...calculation, status: 'posted' }, balance: await balanceOf(client, account.id) };
}

function isoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

async function statement({ societyId, accountId, limit = 50 }) {
  const { rows: accounts } = await db.query(
    'SELECT id, account_no FROM member_accounts WHERE id = $1 AND society_id = $2',
    [accountId, societyId]
  );
  if (!accounts.length) throw notFound('Account not found');

  const { rows } = await db.query(
    `SELECT t.id, t.transaction_no, t.transaction_date, t.transaction_type, t.status,
            d.debit_amount, d.credit_amount, t.narration
       FROM transaction_details d
       JOIN transactions t ON t.id = d.transaction_id
      WHERE d.member_account_id = $1 AND t.society_id = $2
      ORDER BY t.transaction_date DESC, t.created_at DESC
      LIMIT $3`,
    [accountId, societyId, Math.min(limit, 200)]
  );

  const { rows: balances } = await db.query(
    'SELECT balance FROM member_account_balances WHERE member_account_id = $1',
    [accountId]
  );

  return { account: accounts[0], balance: Number(balances[0]?.balance ?? 0), entries: rows };
}

module.exports = { deposit, withdraw, statement, balanceOf, calculateProfit, postProfit };
