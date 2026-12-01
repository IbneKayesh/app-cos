'use strict';

const { nextNumber } = require('../numbering/number-sequence.service');
const { postJournal } = require('../accounting/journal.service');
const audit = require('../audit/audit.service');
const { unprocessable } = require('../../utils/errors');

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
      WHERE t.id = $1 AND t.society_id = $2 FOR UPDATE`,
    [transactionId, societyId]
  );
  const original = rows[0];
  if (!original) throw unprocessable('Transaction not found');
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

module.exports = { post, reverse };
