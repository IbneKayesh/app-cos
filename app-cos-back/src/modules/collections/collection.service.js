'use strict';

const db = require('../../config/db');
const { post } = require('../transactions/transaction.service');
const { ledgerId } = require('../accounting/journal.service');
const receiptService = require('../receipts/receipt.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

async function listPaymentMethods(societyId) {
  const { rows } = await db.query(
    `SELECT id, name, code, requires_reference, is_active
       FROM payment_methods
      WHERE society_id = $1
      ORDER BY name`,
    [societyId]
  );
  return rows;
}

async function createPaymentMethod(societyId, input) {
  const { rows } = await db.query(
    `INSERT INTO payment_methods (society_id, name, code, requires_reference, is_active)
     VALUES ($1,$2,$3,$4,$5) RETURNING id, name, code, requires_reference, is_active`,
    [societyId, input.name, input.code.toUpperCase(), Boolean(input.requiresReference), input.isActive !== false]
  );
  return rows[0];
}

async function updatePaymentMethod(societyId, methodId, input) {
  const { rows } = await db.query(
    `UPDATE payment_methods
        SET name = COALESCE($3, name), requires_reference = COALESCE($4, requires_reference),
            is_active = COALESCE($5, is_active)
      WHERE id = $1 AND society_id = $2
      RETURNING id, name, code, requires_reference, is_active`,
    [methodId, societyId, input.name ?? null, input.requiresReference ?? null, input.isActive ?? null]
  );
  if (!rows.length) throw notFound('Payment method not found');
  return rows[0];
}

async function listDailySummary(societyId) {
  const { rows } = await db.query(
    `SELECT c.collection_date, c.collector_id, u.name AS collector_name,
            COUNT(*)::int AS transaction_count,
            COALESCE(SUM(CASE WHEN c.collection_type = 'savings' THEN c.amount ELSE 0 END), 0) AS savings_amount,
            COALESCE(SUM(CASE WHEN c.collection_type = 'dps' THEN c.amount ELSE 0 END), 0) AS dps_amount,
            COALESCE(SUM(CASE WHEN c.collection_type = 'fdr' THEN c.amount ELSE 0 END), 0) AS fdr_amount,
            COALESCE(SUM(CASE WHEN c.collection_type = 'loan' THEN c.amount ELSE 0 END), 0) AS loan_amount,
            COALESCE(SUM(c.amount), 0) AS total_amount
       FROM collections c
       JOIN users u ON u.id = c.collector_id
      WHERE c.society_id = $1
      GROUP BY c.collection_date, c.collector_id, u.name
      ORDER BY c.collection_date DESC, u.name
      LIMIT 60`,
    [societyId]
  );
  return rows;
}

async function listBatches(societyId) {
  const { rows } = await db.query(
    `SELECT b.*, u.name AS collector_name, br.branch_code
       FROM collection_batches b
       JOIN users u ON u.id = b.collector_id
       JOIN branches br ON br.id = b.branch_id
      WHERE b.society_id = $1
      ORDER BY b.collection_date DESC, b.batch_no DESC
      LIMIT 50`,
    [societyId]
  );
  return rows;
}

async function listCollections(societyId, batchId = null) {
  const { rows } = await db.query(
    `SELECT c.*, m.member_no, m.name_en AS member_name, a.account_no
       FROM collections c
       JOIN members m ON m.id = c.member_id
       JOIN member_accounts a ON a.id = c.member_account_id
      WHERE c.society_id = $1
        AND ($2::uuid IS NULL OR c.batch_id = $2)
      ORDER BY c.created_at DESC
      LIMIT 100`,
    [societyId, batchId]
  );
  return rows;
}

async function openBatch(client, ctx) {
  const { rows: existing } = await client.query(
    `SELECT * FROM collection_batches
      WHERE society_id = $1 AND collector_id = $2 AND collection_date = CURRENT_DATE AND status = 'open'
      LIMIT 1`,
    [ctx.societyId, ctx.userId]
  );
  if (existing.length) return existing[0];

  const { rows: cnt } = await client.query(
    'SELECT COUNT(*)::int AS cnt FROM collection_batches WHERE society_id = $1',
    [ctx.societyId]
  );
  const batchNo = `COL-${String(cnt[0].cnt + 1).padStart(6, '0')}`;
  const branchId = ctx.branchId;
  if (!branchId) throw unprocessable('A branch context is required to open a collection batch');

  const { rows } = await client.query(
    `INSERT INTO collection_batches (society_id, branch_id, collector_id, batch_no, collection_date,
       total_transactions, total_amount, handed_over_amount, difference_amount, status)
     VALUES ($1,$2,$3,$4,CURRENT_DATE,0,0,0,0,'open') RETURNING *`,
    [ctx.societyId, branchId, ctx.userId, batchNo]
  );
  return rows[0];
}

async function recordCollection(client, ctx, input) {
  const amount = Number(input.amount);
  if (!(amount > 0)) throw unprocessable('amount must be greater than zero');

  const { rows: accounts } = await client.query(
    `SELECT a.*, p.product_category, m.name_en AS member_name
       FROM member_accounts a
       JOIN product_types p ON p.id = a.product_type_id
       JOIN members m ON m.id = a.member_id
      WHERE a.id = $1 AND a.society_id = $2`,
    [input.memberAccountId, ctx.societyId]
  );
  const account = accounts[0];
  if (!account) throw notFound('Member account not found');
  if (account.status !== 'active') throw conflict(`Account is ${account.status}`);

  const batch = await openBatch(client, { ...ctx, branchId: account.branch_id });
  const cash = await ledgerId(client, ctx.societyId, '1100');

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionType: 'field_collection',
    referenceType: 'collection_batch',
    referenceId: batch.id,
    memberId: account.member_id,
    amount,
    narration: `Collection ${account.account_no}`,
    journalType: 'receipt',
    lines: [
      { accountId: cash, debit: amount, credit: 0, description: 'Field cash collected' },
      {
        accountId: account.ledger_account_id,
        debit: 0,
        credit: amount,
        memberId: account.member_id,
        description: 'Member collection',
      },
    ],
    details: [
      { memberAccountId: account.id, debitAmount: 0, creditAmount: amount, description: 'Field collection' },
    ],
    ip: ctx.ip,
  });

  const receipt = await receiptService.create(client, {
    societyId: ctx.societyId,
    branchId: account.branch_id,
    userId: ctx.userId,
    transactionId: result.transaction.id,
    memberId: account.member_id,
    amount,
    receiptType: String(account.product_category || 'savings').toLowerCase(),
  });

  const { rows: colRows } = await client.query(
    `INSERT INTO collections (society_id, branch_id, batch_id, member_id, member_account_id, collector_id,
       collection_type, collection_date, amount, payment_method, transaction_id, receipt_id, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_DATE,$8,$9,$10,$11,'posted') RETURNING *`,
    [
      ctx.societyId, account.branch_id, batch.id, account.member_id, account.id, ctx.userId,
      String(account.product_category || 'savings').toLowerCase(), amount, input.paymentMethod || 'cash',
      result.transaction.id, receipt.id,
    ]
  );

  await client.query(
    `UPDATE collection_batches
        SET total_transactions = total_transactions + 1,
            total_amount = total_amount + $1
      WHERE id = $2`,
    [amount, batch.id]
  );

  return { collection: colRows[0], receipt, batchId: batch.id };
}

async function handoverBatch(client, ctx, batchId, { actualAmount, remarks = '' }) {
  const { rows } = await client.query(
    `SELECT * FROM collection_batches WHERE id = $1 AND society_id = $2 FOR UPDATE`,
    [batchId, ctx.societyId]
  );
  const batch = rows[0];
  if (!batch) throw notFound('Collection batch not found');
  if (!['open', 'submitted'].includes(batch.status)) throw conflict(`Batch is already ${batch.status}`);

  const expected = Number(batch.total_amount);
  const actual = Number(actualAmount);
  const diff = Number((actual - expected).toFixed(4));

  await client.query(
    `INSERT INTO cash_handovers (society_id, branch_id, batch_id, collector_id, received_by, handover_date,
       expected_amount, actual_amount, difference_amount, remarks, status)
     VALUES ($1,$2,$3,$4,$5,now(),$6,$7,$8,$9,'verified')`,
    [ctx.societyId, batch.branch_id, batch.id, batch.collector_id, ctx.userId, expected, actual, diff, remarks]
  );

  const { rows: updated } = await client.query(
    `UPDATE collection_batches
        SET handed_over_amount = $1, difference_amount = $2, status = 'closed',
            verified_by = $3, closed_at = now()
      WHERE id = $4 RETURNING *`,
    [actual, diff, ctx.userId, batch.id]
  );
  return updated[0];
}

module.exports = {
  listPaymentMethods,
  createPaymentMethod,
  updatePaymentMethod,
  listDailySummary,
  listBatches,
  listCollections,
  openBatch,
  recordCollection,
  handoverBatch,
};
