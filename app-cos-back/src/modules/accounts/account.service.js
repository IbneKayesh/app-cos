'use strict';

const db = require('../../config/db');
const audit = require('../audit/audit.service');
const { nextNumber } = require('../numbering/number-sequence.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

const ACCOUNT_STATUSES = ['pending', 'active', 'closed', 'blocked'];

async function list({ societyId, memberId = null, status = null, page = 1, pageSize = 20 }) {
  const offset = (page - 1) * pageSize;
  const filters = `a.society_id = $1
    AND ($2::uuid IS NULL OR a.member_id = $2)
    AND ($3::text IS NULL OR a.status = $3)`;

  const { rows } = await db.query(
    `SELECT a.id, a.account_no, a.account_name, a.status, a.opening_date, a.closing_date,
            m.member_no, m.name_en AS member_name, p.name_en AS product_name, p.product_category,
            s.opening_deposit, COALESCE(b.balance, 0) AS balance
       FROM member_accounts a
       JOIN members m ON m.id = a.member_id
       JOIN product_types p ON p.id = a.product_type_id
       LEFT JOIN savings_accounts s ON s.member_account_id = a.id
       LEFT JOIN member_account_balances b ON b.member_account_id = a.id
      WHERE ${filters}
      ORDER BY a.created_at DESC
      LIMIT $4 OFFSET $5`,
    [societyId, memberId, status, pageSize, offset]
  );

  const { rows: countRows } = await db.query(
    `SELECT count(*)::int AS total FROM member_accounts a WHERE ${filters}`,
    [societyId, memberId, status]
  );

  return { rows, total: countRows[0].total, page, pageSize };
}

async function get({ societyId, accountId }) {
  const { rows } = await db.query(
    `SELECT a.*, m.member_no, m.name_en AS member_name, p.name_en AS product_name, p.product_category,
            s.minimum_balance, s.opening_deposit, s.profit_rate, s.profit_calculation_method, s.withdrawal_limit
       FROM member_accounts a
       JOIN members m ON m.id = a.member_id
       JOIN product_types p ON p.id = a.product_type_id
       LEFT JOIN savings_accounts s ON s.member_account_id = a.id
      WHERE a.id = $1 AND a.society_id = $2`,
    [accountId, societyId]
  );
  if (!rows.length) throw notFound('Account not found');

  const { rows: history } = await db.query(
    `SELECT * FROM account_status_history WHERE account_id = $1 AND society_id = $2 ORDER BY changed_at DESC`,
    [accountId, societyId]
  );

  return { ...rows[0], statusHistory: history };
}

async function open(client, ctx, input) {
  const { rows: members } = await client.query(
    'SELECT id, status, branch_id, name_en FROM members WHERE id = $1 AND society_id = $2',
    [input.memberId, ctx.societyId]
  );
  const member = members[0];
  if (!member) throw notFound('Member not found');
  if (member.status !== 'active') throw conflict('Accounts can only be opened for active members');

  const { rows: products } = await client.query(
    'SELECT id, product_category, name_en, is_active FROM product_types WHERE id = $1 AND society_id = $2',
    [input.productTypeId, ctx.societyId]
  );
  const product = products[0];
  if (!product) throw notFound('Product not found');
  if (!product.is_active) throw conflict('Product is inactive');

  // Deposit/loan specifics land in Phase 5/6; opening a bare account now would
  // create a row no module can operate on.
  if (product.product_category !== 'SAVINGS') {
    throw unprocessable(
      `${product.name_en} accounts open in a later phase; only SAVINGS is available now`
    );
  }

  const accountNo = await nextNumber(client, { societyId: ctx.societyId, documentType: 'SAVINGS' });

  const { rows: ledgers } = await client.query(
    `SELECT id FROM chart_of_accounts WHERE society_id = $1 AND account_code = '2100' LIMIT 1`,
    [ctx.societyId]
  );

  const branchId = input.branchId || member.branch_id || ctx.branchId;

  const { rows: accountRows } = await client.query(
    `INSERT INTO member_accounts (society_id, branch_id, member_id, product_type_id, account_no, account_name,
       opening_date, status, ledger_account_id, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'active',$8,$9) RETURNING *`,
    [
      ctx.societyId, branchId, input.memberId, input.productTypeId, accountNo,
      input.accountName || `${member.name_en} - ${product.name_en}`,
      input.openingDate || new Date().toISOString().slice(0, 10),
      input.ledgerAccountId || ledgers[0]?.id || null, ctx.userId,
    ]
  );
  const account = accountRows[0];

  await client.query(
    `INSERT INTO savings_accounts (id, society_id, branch_id, member_account_id, minimum_balance, opening_deposit,
       profit_rate, profit_calculation_method, withdrawal_limit, last_profit_calculation_date)
     VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [
      ctx.societyId, branchId, account.id,
      input.minimumBalance ?? 500, input.openingDeposit ?? 0,
      input.profitRate ?? 0.06, input.profitCalculationMethod || 'daily_balance',
      input.withdrawalLimit ?? 50000,
      input.openingDate || new Date().toISOString().slice(0, 10),
    ]
  );

  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,'none','active','Account opened',$3,now())`,
    [ctx.societyId, account.id, ctx.userId]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId,
    userId: ctx.userId,
    action: 'account.opened',
    module: 'accounts',
    tableName: 'member_accounts',
    recordId: account.id,
    newValues: { account_no: account.account_no, member_id: input.memberId, product: product.product_category },
    ip: ctx.ip,
  });

  return account;
}

async function changeStatus(client, ctx, accountId, { status, reason }) {
  if (!ACCOUNT_STATUSES.includes(status)) {
    throw unprocessable(`status must be one of ${ACCOUNT_STATUSES.join(', ')}`);
  }

  const { rows } = await client.query(
    'SELECT id, status, branch_id FROM member_accounts WHERE id = $1 AND society_id = $2 FOR UPDATE',
    [accountId, ctx.societyId]
  );
  const account = rows[0];
  if (!account) throw notFound('Account not found');
  if (account.status === status) throw conflict(`Account is already ${status}`);

  await client.query(
    `UPDATE member_accounts SET status = $1, closing_date = $2 WHERE id = $3`,
    [status, status === 'closed' ? new Date().toISOString().slice(0, 10) : null, accountId]
  );

  await client.query(
    `INSERT INTO account_status_history (society_id, account_id, old_status, new_status, reason, changed_by, changed_at)
     VALUES ($1,$2,$3,$4,$5,$6,now())`,
    // reason is NOT NULL in the schema: an empty string is the "not supplied" case.
    [ctx.societyId, accountId, account.status, status, reason || '', ctx.userId]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    action: 'account.status_changed',
    module: 'accounts',
    tableName: 'member_accounts',
    recordId: accountId,
    oldValues: { status: account.status },
    newValues: { status, reason },
    ip: ctx.ip,
  });

  return { id: accountId, status };
}

module.exports = { list, get, open, changeStatus, ACCOUNT_STATUSES };
