'use strict';

const db = require('../../config/db');
const { nextNumber } = require('../numbering/number-sequence.service');
const { postJournal } = require('../accounting/journal.service');
const audit = require('../audit/audit.service');
const { notFound, unprocessable } = require('../../utils/errors');

/**
 * The single entry point for money movement: header + member-account details +
 * balanced journal, all inside the caller's transaction.
 */
async function post(client, {
  societyId,
  branchId,
  userId,
  transactionType,
  referenceType,
  referenceId = null,
  memberId = null,
  paymentMethodId = null,
  amount,
  narration,
  journalType = 'receipt',
  transactionDate,
  lines,
  details = [],
  ip,
}) {
  if (!client) throw new Error('postTransaction requires a transaction client');
  if (!Array.isArray(lines) || lines.length < 2) {
    throw unprocessable('A transaction needs at least two journal lines');
  }
  if (!transactionType || !referenceType) {
    throw unprocessable('transactionType and referenceType are required');
  }

  const date = transactionDate || new Date().toISOString().slice(0, 10);
  const transactionNo = await nextNumber(client, { societyId, documentType: 'TRANSACTION' });

  const { rows } = await client.query(
    `INSERT INTO transactions (society_id, branch_id, transaction_no, transaction_date, transaction_type,
       reference_type, reference_id, member_id, payment_method_id, amount, narration, status,
       created_by, posted_by, posted_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'posted',$12,$12,now())
     RETURNING *`,
    [
      societyId, branchId, transactionNo, date, transactionType, referenceType, referenceId,
      memberId, paymentMethodId, amount, narration || '', userId,
    ]
  );
  const transaction = rows[0];

  for (const detail of details) {
    await client.query(
      `INSERT INTO transaction_details (society_id, transaction_id, member_account_id, debit_amount,
         credit_amount, description)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        societyId, transaction.id, detail.memberAccountId || null,
        detail.debitAmount || 0, detail.creditAmount || 0, detail.description || narration || '',
      ]
    );
  }

  const journal = await postJournal(client, {
    societyId,
    branchId,
    userId,
    journalDate: date,
    journalType,
    sourceType: 'transaction',
    sourceId: transaction.id,
    narration: narration || `${transactionType} ${transactionNo}`,
    lines,
  });

  await client.query('UPDATE transactions SET journal_entry_id = $1 WHERE id = $2', [journal.id, transaction.id]);

  await audit.record(client, {
    societyId,
    branchId,
    userId,
    action: `transaction.${transactionType}`,
    module: 'transactions',
    tableName: 'transactions',
    recordId: transaction.id,
    newValues: { transaction_no: transactionNo, amount, journal_no: journal.journal_no },
    ip,
  });

  return { transaction: { ...transaction, journal_entry_id: journal.id }, journal };
}

/** Reversal: a mirror transaction plus a reversed status on the original. */
async function reverse(client, { societyId, branchId, userId, transactionId, reason, ip }) {
  const { rows } = await client.query(
    `SELECT t.*, j.journal_no
       FROM transactions t LEFT JOIN journal_entries j ON j.id = t.journal_entry_id
      WHERE t.id = $1 AND t.society_id = $2 FOR UPDATE OF t`,
    [transactionId, societyId]
  );
  const original = rows[0];
  if (!original) throw notFound('Transaction not found');
  if (original.status !== 'posted') throw unprocessable(`Only posted transactions can be reversed (is ${original.status})`);

  const { rows: lines } = await client.query(
    `SELECT account_id, member_id, description, debit, credit
       FROM journal_lines WHERE journal_entry_id = $1 ORDER BY line_no`,
    [original.journal_entry_id]
  );

  const reversal = await post(client, {
    societyId,
    branchId,
    userId,
    transactionType: 'reversal',
    referenceType: 'transaction',
    referenceId: original.id,
    memberId: original.member_id,
    paymentMethodId: original.payment_method_id,
    amount: original.amount,
    narration: `Reversal of ${original.transaction_no}: ${reason || ''}`.trim(),
    journalType: 'journal',
    lines: lines.map((line) => ({
      accountId: line.account_id,
      memberId: line.member_id,
      description: `Reversal: ${line.description}`,
      debit: line.credit,
      credit: line.debit,
    })),
    ip,
  });

  await client.query(
    `UPDATE transactions SET status = 'reversed' WHERE id = $1`,
    [original.id]
  );

  await client.query(
    `INSERT INTO transaction_reversals (society_id, original_transaction_id, reversal_transaction_id,
       reason, reversed_by, reversed_at)
     VALUES ($1,$2,$3,$4,$5,now())`,
    [societyId, original.id, reversal.transaction.id, reason || '', userId]
  );

  return reversal;
}

async function list({
  societyId,
  memberId = null,
  accountId = null,
  transactionType = null,
  status = null,
  from = null,
  to = null,
  page = 1,
  pageSize = 20,
}) {
  const filters = `
    WHERE t.society_id = $1
      AND ($2::uuid IS NULL OR t.member_id = $2)
      AND ($3::text IS NULL OR t.transaction_type = $3)
      AND ($4::text IS NULL OR t.status = $4)
      AND ($5::date IS NULL OR t.transaction_date >= $5)
      AND ($6::date IS NULL OR t.transaction_date <= $6)
      AND ($7::uuid IS NULL OR EXISTS (
        SELECT 1 FROM transaction_details d
         WHERE d.transaction_id = t.id AND d.member_account_id = $7
      ))`;
  const params = [societyId, memberId, transactionType, status, from, to, accountId];

  const { rows: countRows } = await db.query(
    `SELECT COUNT(*)::int AS total FROM transactions t ${filters}`,
    params
  );

  const offset = (page - 1) * pageSize;
  const { rows } = await db.query(
    `SELECT t.id, t.transaction_no, t.transaction_date, t.transaction_type,
            t.reference_type, t.reference_id, t.member_id,
            m.member_no, m.name_en AS member_name,
            t.payment_method_id, pm.name AS payment_method,
            t.amount, t.narration, t.status, t.journal_entry_id,
            j.journal_no, t.created_at
       FROM transactions t
       LEFT JOIN members m ON m.id = t.member_id
       LEFT JOIN payment_methods pm ON pm.id = t.payment_method_id
       LEFT JOIN journal_entries j ON j.id = t.journal_entry_id
       ${filters}
      ORDER BY t.transaction_date DESC, t.created_at DESC
      LIMIT $8 OFFSET $9`,
    [...params, pageSize, offset]
  );

  return { rows, page, pageSize, total: countRows[0].total };
}

async function get({ societyId, transactionId }) {
  const { rows } = await db.query(
    `SELECT t.*, m.member_no, m.name_en AS member_name,
            pm.name AS payment_method, j.journal_no
       FROM transactions t
       LEFT JOIN members m ON m.id = t.member_id
       LEFT JOIN payment_methods pm ON pm.id = t.payment_method_id
       LEFT JOIN journal_entries j ON j.id = t.journal_entry_id
      WHERE t.id = $1 AND t.society_id = $2`,
    [transactionId, societyId]
  );
  const transaction = rows[0];
  if (!transaction) throw notFound('Transaction not found');

  const { rows: details } = await db.query(
    `SELECT d.id, d.member_account_id, d.debit_amount, d.credit_amount, d.description,
            a.account_no, p.product_category
       FROM transaction_details d
       LEFT JOIN member_accounts a ON a.id = d.member_account_id
       LEFT JOIN product_types p ON p.id = a.product_type_id
      WHERE d.transaction_id = $1
      ORDER BY d.id`,
    [transactionId]
  );

  const { rows: journalLines } = transaction.journal_entry_id
    ? await db.query(
        `SELECT l.id, l.account_id, l.member_id, l.description, l.debit, l.credit, l.line_no,
                c.account_code, c.name_en AS account_name
           FROM journal_lines l
           JOIN chart_of_accounts c ON c.id = l.account_id
          WHERE l.journal_entry_id = $1
          ORDER BY l.line_no`,
        [transaction.journal_entry_id]
      )
    : { rows: [] };

  const { rows: reversals } = await db.query(
    `SELECT r.id, r.reason, r.reversed_at, r.reversal_transaction_id,
            rt.transaction_no AS reversal_no
       FROM transaction_reversals r
       JOIN transactions rt ON rt.id = r.reversal_transaction_id
      WHERE r.original_transaction_id = $1`,
    [transactionId]
  );

  const { rows: reverses } = await db.query(
    `SELECT r.original_transaction_id, ot.transaction_no AS original_no, r.reason, r.reversed_at
       FROM transaction_reversals r
       JOIN transactions ot ON ot.id = r.original_transaction_id
      WHERE r.reversal_transaction_id = $1`,
    [transactionId]
  );

  const { rows: receipts } = await db.query(
    `SELECT id, receipt_no, receipt_type, print_count, status, issued_date, amount
       FROM receipts WHERE transaction_id = $1 ORDER BY issued_date DESC`,
    [transactionId]
  );

  return { ...transaction, details, journalLines, reversals, reverses, receipts };
}

module.exports = { post, reverse, list, get };
