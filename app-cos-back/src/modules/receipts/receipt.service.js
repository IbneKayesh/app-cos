'use strict';

const db = require('../../config/db');
const { nextNumber } = require('../numbering/number-sequence.service');
const audit = require('../audit/audit.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

const RECEIPT_SELECT = `
  SELECT r.id, r.receipt_no, r.issued_date, r.amount, r.receipt_type, r.print_count, r.status,
         t.transaction_no, t.transaction_type, t.transaction_date,
         m.member_no, m.name_en AS member_name,
         pm.name AS payment_method, pm.code AS payment_method_code,
         u.name AS issued_by_name,
         s.name_en AS society_name, s.name_bn AS society_name_bn, s.society_code,
         b.name_en AS branch_name, b.branch_code
    FROM receipts r
    JOIN transactions t ON t.id = r.transaction_id
    LEFT JOIN members m ON m.id = r.member_id
    LEFT JOIN payment_methods pm ON pm.id = r.payment_method_id
    LEFT JOIN users u ON u.id = r.issued_by
    JOIN societies s ON s.id = r.society_id
    JOIN branches b ON b.id = r.branch_id
   WHERE r.id = $1 AND r.society_id = $2`;

async function fetch(runner, societyId, receiptId, { forUpdate = false } = {}) {
  const { rows } = await runner.query(`${RECEIPT_SELECT}${forUpdate ? ' FOR UPDATE OF r' : ''}`, [
    receiptId,
    societyId,
  ]);
  if (!rows.length) throw notFound('Receipt not found');
  return rows[0];
}

async function defaultPaymentMethodId(client, societyId) {
  const { rows } = await client.query(
    `SELECT id FROM payment_methods WHERE society_id = $1 AND code = 'CASH' LIMIT 1`,
    [societyId]
  );
  return rows[0]?.id ?? null;
}

/** Called by every money module right after its transaction is posted. */
async function create(client, {
  societyId,
  branchId,
  userId,
  transactionId,
  memberId = null,
  amount,
  paymentMethodId = null,
  receiptType = 'deposit',
}) {
  const methodId = paymentMethodId || (await defaultPaymentMethodId(client, societyId));
  if (!methodId) throw unprocessable('No cash payment method is configured for receipts');

  const receiptNo = await nextNumber(client, { societyId, documentType: 'RECEIPT' });
  const { rows } = await client.query(
    `INSERT INTO receipts (society_id, branch_id, receipt_no, transaction_id, member_id, issued_date,
       amount, payment_method_id, issued_by, receipt_type, print_count, status)
     VALUES ($1,$2,$3,$4,$5,now(),$6,$7,$8,$9,0,'issued')
     RETURNING id`,
    [
      societyId, branchId, receiptNo, transactionId, memberId, amount, methodId, userId, receiptType,
    ]
  );

  await audit.record(client, {
    societyId,
    branchId,
    userId,
    action: 'receipt.issued',
    module: 'collections',
    tableName: 'receipts',
    recordId: rows[0].id,
    newValues: { receipt_no: receiptNo, amount, receipt_type: receiptType },
  });

  return fetch(client, societyId, rows[0].id);
}

async function get({ societyId, receiptId }) {
  return fetch(db, societyId, receiptId);
}

async function list({ societyId }) {
  const { rows } = await db.query(
    `SELECT r.id, r.receipt_no, r.issued_date, r.amount, r.receipt_type, r.print_count, r.status,
            t.transaction_no, t.transaction_type,
            m.member_no, m.name_en AS member_name,
            pm.name AS payment_method
       FROM receipts r
       JOIN transactions t ON t.id = r.transaction_id
       LEFT JOIN members m ON m.id = r.member_id
       LEFT JOIN payment_methods pm ON pm.id = r.payment_method_id
      WHERE r.society_id = $1
      ORDER BY r.issued_date DESC, r.receipt_no DESC
      LIMIT 100`,
    [societyId]
  );
  return rows;
}

/** Increments the print counter; the printed paper always shows the new count. */
async function registerPrint(client, { societyId, userId, receiptId, ip }) {
  const existing = await fetch(client, societyId, receiptId, { forUpdate: true });
  if (existing.status !== 'issued') {
    throw conflict(`Receipt is ${existing.status} and cannot be printed`);
  }

  const { rows } = await client.query(
    `UPDATE receipts SET print_count = print_count + 1 WHERE id = $1 AND society_id = $2
     RETURNING print_count`,
    [receiptId, societyId]
  );

  await audit.record(client, {
    societyId,
    userId,
    action: 'receipt.printed',
    module: 'collections',
    tableName: 'receipts',
    recordId: receiptId,
    oldValues: { print_count: existing.print_count },
    newValues: { print_count: rows[0].print_count },
    ip,
  });

  return fetch(client, societyId, receiptId);
}

module.exports = { create, get, list, registerPrint };
