'use strict';

const db = require('../../config/db');
const { nextNumber } = require('../numbering/number-sequence.service');
const { post } = require('../transactions/transaction.service');
const { ledgerId } = require('../accounting/journal.service');
const receiptService = require('../receipts/receipt.service');
const audit = require('../audit/audit.service');
const { conflict, notFound, unprocessable } = require('../../utils/errors');

function isoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}

function addPeriod(dateStr, frequency, stepCount) {
  const date = new Date(`${dateStr}T00:00:00Z`);
  if (frequency === 'daily') date.setUTCDate(date.getUTCDate() + stepCount);
  else if (frequency === 'weekly') date.setUTCDate(date.getUTCDate() + stepCount * 7);
  else if (frequency === 'half-yearly') date.setUTCMonth(date.getUTCMonth() + stepCount * 6);
  else if (frequency === 'yearly') date.setUTCFullYear(date.getUTCFullYear() + stepCount);
  else date.setUTCMonth(date.getUTCMonth() + stepCount);
  return date.toISOString().slice(0, 10);
}

function round4(n) {
  return Number(Number(n).toFixed(4));
}

/**
 * Generates an amortization schedule for flat or reducing balance loans.
 * Ensures SUM(principal_due) === principal exactly (final installment absorbs rounding).
 */
function buildAmortization({ principal, annualRate, months, method = 'reducing', frequency = 'monthly', startDate }) {
  const count = months; // monthly default; other frequencies scale if needed
  const rows = [];
  let opening = principal;

  if (method === 'flat') {
    const totalInterest = round4((principal * annualRate * months) / 12);
    const basePrincipal = round4(principal / count);
    const baseInterest = round4(totalInterest / count);
    let remPrincipal = principal;
    let remInterest = totalInterest;

    for (let i = 1; i <= count; i += 1) {
      const isLast = i === count;
      const pDue = isLast ? round4(remPrincipal) : basePrincipal;
      const iDue = isLast ? round4(remInterest) : baseInterest;
      const closing = round4(Math.max(0, opening - pDue));
      rows.push({
        installmentNo: i,
        dueDate: addPeriod(startDate, frequency, i),
        openingPrincipal: opening,
        principalDue: pDue,
        interestDue: iDue,
        totalDue: round4(pDue + iDue),
        closingPrincipal: closing,
      });
      remPrincipal = round4(remPrincipal - pDue);
      remInterest = round4(remInterest - iDue);
      opening = closing;
    }
    return rows;
  }

  // Reducing balance (EMI)
  const monthlyRate = annualRate / 12;
  const emi =
    monthlyRate > 0
      ? (principal * monthlyRate * Math.pow(1 + monthlyRate, count)) / (Math.pow(1 + monthlyRate, count) - 1)
      : principal / count;

  let remPrincipal = principal;
  for (let i = 1; i <= count; i += 1) {
    const isLast = i === count;
    const iDue = round4(opening * monthlyRate);
    const pDue = isLast ? round4(remPrincipal) : round4(Math.min(remPrincipal, emi - iDue));
    const closing = round4(Math.max(0, opening - pDue));
    rows.push({
      installmentNo: i,
      dueDate: addPeriod(startDate, frequency, i),
      openingPrincipal: opening,
      principalDue: pDue,
      interestDue: iDue,
      totalDue: round4(pDue + iDue),
      closingPrincipal: closing,
    });
    remPrincipal = round4(remPrincipal - pDue);
    opening = closing;
  }
  return rows;
}

async function listApplications({ societyId, memberId = null, status = null }) {
  const { rows } = await db.query(
    `SELECT la.*, m.member_no, m.name_en AS member_name, p.name_en AS product_name
       FROM loan_applications la
       JOIN members m ON m.id = la.member_id
       JOIN product_types p ON p.id = la.product_type_id
      WHERE la.society_id = $1
        AND ($2::uuid IS NULL OR la.member_id = $2)
        AND ($3::text IS NULL OR la.status = $3)
      ORDER BY la.application_date DESC, la.application_no DESC
      LIMIT 100`,
    [societyId, memberId, status]
  );
  return rows;
}

async function apply(client, ctx, input) {
  const { rows: members } = await client.query(
    'SELECT id, status, branch_id, name_en FROM members WHERE id = $1 AND society_id = $2',
    [input.memberId, ctx.societyId]
  );
  const member = members[0];
  if (!member) throw notFound('Member not found');
  if (member.status !== 'active') throw conflict('Loans can only be requested by active members');

  const { rows: products } = await client.query(
    'SELECT id, name_en, is_active, product_category FROM product_types WHERE id = $1 AND society_id = $2',
    [input.productTypeId, ctx.societyId]
  );
  const product = products[0];
  if (!product) throw notFound('Product not found');
  if (!product.is_active) throw conflict('Product is inactive');
  if (product.product_category !== 'LOAN') throw unprocessable('Selected product is not a LOAN product');

  const { rows: rules } = await client.query(
    `SELECT rate, calculation_method, minimum_amount, maximum_amount, minimum_duration, maximum_duration
       FROM product_rules
      WHERE product_type_id = $1 AND society_id = $2 AND status = 'active'
      ORDER BY effective_from DESC LIMIT 1`,
    [product.id, ctx.societyId]
  );
  const rule = rules[0];
  const amount = Number(input.requestedAmount);
  const duration = Number(input.requestedDuration);

  if (!(amount > 0)) throw unprocessable('requestedAmount must be greater than zero');
  if (!(duration > 0)) throw unprocessable('requestedDuration must be greater than zero');
  if (rule) {
    if (amount < Number(rule.minimum_amount)) {
      throw unprocessable(`Requested amount is below product minimum of ${rule.minimum_amount}`);
    }
    if (Number(rule.maximum_amount) > 0 && amount > Number(rule.maximum_amount)) {
      throw unprocessable(`Requested amount exceeds product maximum of ${rule.maximum_amount}`);
    }
    if (duration < Number(rule.minimum_duration) || duration > Number(rule.maximum_duration)) {
      throw unprocessable(`Duration must be between ${rule.minimum_duration} and ${rule.maximum_duration} months`);
    }
  }

  const { rows: countRows } = await client.query(
    'SELECT COUNT(*)::int AS cnt FROM loan_applications WHERE society_id = $1',
    [ctx.societyId]
  );
  const appNo = `LNA-${String(countRows[0].cnt + 1).padStart(6, '0')}`;
  const rate = Number(input.proposedInterestRate ?? rule?.rate ?? 0.12);
  const branchId = member.branch_id || ctx.branchId;

  const { rows } = await client.query(
    `INSERT INTO loan_applications (society_id, branch_id, member_id, application_no, product_type_id,
       requested_amount, purpose, requested_duration, duration_unit, application_date, proposed_interest_rate,
       status, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'months',CURRENT_DATE,$9,'pending',$10) RETURNING *`,
    [
      ctx.societyId, branchId, member.id, appNo, product.id, amount,
      input.purpose || 'Personal', duration, rate, ctx.userId,
    ]
  );

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId,
    userId: ctx.userId,
    action: 'loan.applied',
    module: 'loans',
    tableName: 'loan_applications',
    recordId: rows[0].id,
    newValues: { application_no: appNo, amount, duration, rate },
    ip: ctx.ip,
  });

  return rows[0];
}

async function decideApplication(client, ctx, applicationId, { decision, approvedAmount, approvedRate, remarks = '' }) {
  const { rows: apps } = await client.query(
    `SELECT la.*, m.name_en AS member_name, p.name_en AS product_name
       FROM loan_applications la
       JOIN members m ON m.id = la.member_id
       JOIN product_types p ON p.id = la.product_type_id
      WHERE la.id = $1 AND la.society_id = $2
      FOR UPDATE OF la`,
    [applicationId, ctx.societyId]
  );
  const app = apps[0];
  if (!app) throw notFound('Loan application not found');
  if (app.status !== 'pending') throw conflict(`Application is already ${app.status}`);

  const amount = Number(approvedAmount ?? app.requested_amount);
  const rate = Number(approvedRate ?? app.proposed_interest_rate);

  await client.query(
    `INSERT INTO loan_approvals (society_id, loan_application_id, approval_level, approver_id,
       approved_amount, approved_rate, remarks, decision, decision_at)
     VALUES ($1,$2,1,$3,$4,$5,$6,$7,now())`,
    [ctx.societyId, app.id, ctx.userId, amount, rate, remarks, decision]
  );

  await client.query('UPDATE loan_applications SET status = $1 WHERE id = $2', [decision, app.id]);

  if (decision === 'rejected') {
    return { application: { ...app, status: 'rejected' }, loan: null };
  }

  // Approved: create member_account + loan_account + amortization schedules
  const { rows: rules } = await client.query(
    `SELECT calculation_method, frequency FROM product_rules
      WHERE product_type_id = $1 AND society_id = $2 AND status = 'active'
      ORDER BY effective_from DESC LIMIT 1`,
    [app.product_type_id, ctx.societyId]
  );
  const method = rules[0]?.calculation_method || 'reducing';
  const frequency = rules[0]?.frequency || 'monthly';
  const startDate = isoDate(Date.now());
  const months = Number(app.requested_duration);
  const firstDueDate = addPeriod(startDate, frequency, 1);
  const maturityDate = addPeriod(startDate, frequency, months);

  const accountNo = await nextNumber(client, { societyId: ctx.societyId, documentType: 'LOAN' });
  const ledger = await ledgerId(client, ctx.societyId, '1200');

  const { rows: acctRows } = await client.query(
    `INSERT INTO member_accounts (society_id, branch_id, member_id, product_type_id, account_no, account_name,
       opening_date, status, ledger_account_id, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9) RETURNING *`,
    [
      ctx.societyId, app.branch_id, app.member_id, app.product_type_id, accountNo,
      `${app.member_name} - ${app.product_name}`, startDate, ledger, ctx.userId,
    ]
  );
  const account = acctRows[0];

  const scheduleRows = buildAmortization({
    principal: amount,
    annualRate: rate,
    months,
    method,
    frequency,
    startDate,
  });
  const totalInterest = round4(scheduleRows.reduce((s, r) => s + r.interestDue, 0));

  const { rows: loanRows } = await client.query(
    `INSERT INTO loan_accounts (society_id, branch_id, member_account_id, loan_application_id,
       loan_amount, disbursed_amount, interest_rate, calculation_method, installment_frequency,
       installment_count, start_date, first_due_date, maturity_date, outstanding_principal,
       outstanding_interest, status)
     VALUES ($1,$2,$3,$4,$5,0,$6,$7,$8,$9,$10,$11,$12,$5,$13,'pending') RETURNING *`,
    [
      ctx.societyId, app.branch_id, account.id, app.id, amount, rate, method, frequency,
      months, startDate, firstDueDate, maturityDate, totalInterest,
    ]
  );
  const loan = loanRows[0];

  for (const r of scheduleRows) {
    await client.query(
      `INSERT INTO loan_schedules (society_id, loan_account_id, installment_no, due_date, opening_principal,
         principal_due, interest_due, total_due, paid_principal, paid_interest, paid_amount, closing_principal, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,0,0,0,$9,'pending')`,
      [
        ctx.societyId, loan.id, r.installmentNo, r.dueDate, r.openingPrincipal,
        r.principalDue, r.interestDue, r.totalDue, r.closingPrincipal,
      ]
    );
  }

  return { application: { ...app, status: 'approved' }, loan: await get(client, ctx.societyId, loan.id) };
}

async function disburse(client, ctx, loanId, { deductions = 0, paymentMethod = 'cash' } = {}) {
  const { rows } = await client.query(
    `SELECT l.*, a.account_no, a.ledger_account_id, a.member_id, a.branch_id
       FROM loan_accounts l
       JOIN member_accounts a ON a.id = l.member_account_id
      WHERE l.id = $1 AND l.society_id = $2
      FOR UPDATE OF l`,
    [loanId, ctx.societyId]
  );
  const loan = rows[0];
  if (!loan) throw notFound('Loan account not found');
  if (loan.status !== 'pending') throw conflict(`Loan is already ${loan.status}`);

  const gross = Number(loan.loan_amount);
  const ded = Number(deductions || 0);
  const net = round4(gross - ded);
  if (net <= 0) throw unprocessable('Net disbursement amount must be greater than zero');

  const cash = await ledgerId(client, ctx.societyId, '1100');
  const lines = [
    {
      accountId: loan.ledger_account_id,
      debit: gross,
      credit: 0,
      memberId: loan.member_id,
      description: 'Loan disbursed',
    },
    { accountId: cash, debit: 0, credit: net, description: 'Cash paid to borrower' },
  ];
  if (ded > 0) {
    const feeAccount = await ledgerId(client, ctx.societyId, '4200');
    lines.push({ accountId: feeAccount, debit: 0, credit: ded, description: 'Loan processing deductions' });
  }

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: loan.branch_id,
    userId: ctx.userId,
    transactionType: 'loan_disbursement',
    referenceType: 'loan_account',
    referenceId: loan.id,
    memberId: loan.member_id,
    amount: gross,
    narration: `Loan disbursement ${loan.account_no}`,
    journalType: 'payment',
    lines,
    details: [
      { memberAccountId: loan.member_account_id, debitAmount: gross, creditAmount: 0, description: 'Loan disbursed' },
    ],
    ip: ctx.ip,
  });

  const { rows: cntRows } = await client.query(
    'SELECT COUNT(*)::int AS cnt FROM loan_disbursements WHERE society_id = $1',
    [ctx.societyId]
  );
  const disbNo = `LND-${String(cntRows[0].cnt + 1).padStart(6, '0')}`;

  await client.query(
    `INSERT INTO loan_disbursements (society_id, branch_id, loan_account_id, disbursement_no, disbursement_date,
       gross_amount, deductions, net_amount, payment_method, journal_entry_id, approved_by, paid_by, status)
     VALUES ($1,$2,$3,$4,CURRENT_DATE,$5,$6,$7,$8,$9,$10,$10,'paid')`,
    [ctx.societyId, loan.branch_id, loan.id, disbNo, gross, ded, net, paymentMethod, result.journal.id, ctx.userId]
  );

  await client.query(
    "UPDATE loan_accounts SET disbursed_amount = $1, status = 'active' WHERE id = $2",
    [net, loan.id]
  );
  await client.query(
    "UPDATE member_accounts SET status = 'active' WHERE id = $1",
    [loan.member_account_id]
  );

  return get(client, ctx.societyId, loan.id);
}

async function list({ societyId, memberId = null, status = null }) {
  const { rows } = await db.query(
    `SELECT l.*, a.account_no, a.member_id, m.member_no, m.name_en AS member_name,
            (SELECT MIN(s.due_date) FROM loan_schedules s
              WHERE s.loan_account_id = l.id AND s.status <> 'paid') AS next_due_date
       FROM loan_accounts l
       JOIN member_accounts a ON a.id = l.member_account_id
       JOIN members m ON m.id = a.member_id
      WHERE l.society_id = $1
        AND ($2::uuid IS NULL OR a.member_id = $2)
        AND ($3::text IS NULL OR l.status = $3)
      ORDER BY l.start_date DESC
      LIMIT 100`,
    [societyId, memberId, status]
  );
  return rows;
}

async function get(runner, societyId, loanId) {
  const { rows } = await runner.query(
    `SELECT l.*, a.account_no, a.ledger_account_id, a.member_id, a.status AS account_status,
            m.member_no, m.name_en AS member_name, p.name_en AS product_name
       FROM loan_accounts l
       JOIN member_accounts a ON a.id = l.member_account_id
       JOIN members m ON m.id = a.member_id
       JOIN product_types p ON p.id = a.product_type_id
      WHERE l.id = $1 AND l.society_id = $2`,
    [loanId, societyId]
  );
  if (!rows.length) throw notFound('Loan account not found');

  const [schedules, approvals, disbursements, payments] = await Promise.all([
    runner.query(`SELECT * FROM loan_schedules WHERE loan_account_id = $1 ORDER BY installment_no`, [loanId]),
    runner.query(
      `SELECT a.*, u.name AS approver_name
         FROM loan_approvals a
         LEFT JOIN users u ON u.id = a.approver_id
        WHERE a.loan_application_id = $1
        ORDER BY a.approval_level, a.decision_at`,
      [rows[0].loan_application_id]
    ),
    runner.query(
      `SELECT * FROM loan_disbursements WHERE loan_account_id = $1 ORDER BY disbursement_date DESC`,
      [loanId]
    ),
    runner.query(
      `SELECT p.*, r.receipt_no
         FROM loan_payments p
         LEFT JOIN receipts r ON r.id = p.receipt_id
        WHERE p.loan_account_id = $1
        ORDER BY p.payment_date DESC`,
      [loanId]
    ),
  ]);
  return {
    ...rows[0],
    schedules: schedules.rows,
    approvals: approvals.rows,
    disbursements: disbursements.rows,
    payments: payments.rows,
  };
}

async function repay(client, ctx, loanId, { amount }) {
  const { rows } = await client.query(
    `SELECT l.*, a.account_no, a.ledger_account_id, a.member_id, a.branch_id
       FROM loan_accounts l
       JOIN member_accounts a ON a.id = l.member_account_id
      WHERE l.id = $1 AND l.society_id = $2
      FOR UPDATE OF l`,
    [loanId, ctx.societyId]
  );
  const loan = rows[0];
  if (!loan) throw notFound('Loan account not found');
  if (loan.status !== 'active') throw conflict(`Loan is ${loan.status}`);

  const totalPay = Number(amount);
  if (!(totalPay > 0)) throw unprocessable('amount must be greater than zero');

  const { rows: schedules } = await client.query(
    `SELECT * FROM loan_schedules
      WHERE loan_account_id = $1 AND status <> 'paid'
      ORDER BY installment_no
      FOR UPDATE`,
    [loanId]
  );
  if (!schedules.length) throw conflict('Loan has no remaining installments');

  let remaining = totalPay;
  let totalInterestPaid = 0;
  let totalPrincipalPaid = 0;

  for (const s of schedules) {
    if (remaining <= 0) break;
    const iRem = round4(Number(s.interest_due) - Number(s.paid_interest));
    const pRem = round4(Number(s.principal_due) - Number(s.paid_principal));

    const iPay = round4(Math.min(remaining, Math.max(0, iRem)));
    remaining = round4(remaining - iPay);

    const pPay = round4(Math.min(remaining, Math.max(0, pRem)));
    remaining = round4(remaining - pPay);

    totalInterestPaid = round4(totalInterestPaid + iPay);
    totalPrincipalPaid = round4(totalPrincipalPaid + pPay);

    const newPaidInt = round4(Number(s.paid_interest) + iPay);
    const newPaidPrin = round4(Number(s.paid_principal) + pPay);
    const newPaidAmt = round4(newPaidInt + newPaidPrin);
    const newStatus =
      newPaidAmt >= Number(s.total_due) - 0.004 ? 'paid' : newPaidAmt > 0 ? 'partial' : s.status;

    await client.query(
      `UPDATE loan_schedules SET paid_interest = $1, paid_principal = $2, paid_amount = $3, status = $4 WHERE id = $5`,
      [newPaidInt, newPaidPrin, newPaidAmt, newStatus, s.id]
    );
  }

  const cash = await ledgerId(client, ctx.societyId, '1100');
  const interestIncome = await ledgerId(client, ctx.societyId, '4100');

  const lines = [{ accountId: cash, debit: totalPay, credit: 0, description: 'Loan repayment received' }];
  if (totalPrincipalPaid > 0) {
    lines.push({
      accountId: loan.ledger_account_id,
      debit: 0,
      credit: totalPrincipalPaid,
      memberId: loan.member_id,
      description: 'Loan principal repaid',
    });
  }
  if (totalInterestPaid > 0) {
    lines.push({
      accountId: interestIncome,
      debit: 0,
      credit: totalInterestPaid,
      description: 'Loan interest income',
    });
  }
  if (remaining > 0) {
    lines.push({
      accountId: loan.ledger_account_id,
      debit: 0,
      credit: remaining,
      memberId: loan.member_id,
      description: 'Loan advance payment',
    });
  }

  const result = await post(client, {
    societyId: ctx.societyId,
    branchId: loan.branch_id,
    userId: ctx.userId,
    transactionType: 'loan_repayment',
    referenceType: 'loan_account',
    referenceId: loan.id,
    memberId: loan.member_id,
    amount: totalPay,
    narration: `Loan repayment ${loan.account_no}`,
    journalType: 'receipt',
    lines,
    details: [
      { memberAccountId: loan.member_account_id, debitAmount: 0, creditAmount: totalPay, description: 'Loan repayment' },
    ],
    ip: ctx.ip,
  });

  const receipt = await receiptService.create(client, {
    societyId: ctx.societyId,
    branchId: loan.branch_id,
    userId: ctx.userId,
    transactionId: result.transaction.id,
    memberId: loan.member_id,
    amount: totalPay,
    receiptType: 'loan',
  });

  await client.query(
    `INSERT INTO loan_payments (society_id, branch_id, loan_account_id, transaction_id, payment_date,
       total_amount, principal_amount, interest_amount, penalty_amount, advance_amount, collected_by, receipt_id, status)
     VALUES ($1,$2,$3,$4,CURRENT_DATE,$5,$6,$7,0,$8,$9,$10,'posted')`,
    [
      ctx.societyId, loan.branch_id, loan.id, result.transaction.id, totalPay,
      totalPrincipalPaid, totalInterestPaid, remaining, ctx.userId, receipt.id,
    ]
  );

  const newOutPrin = round4(Math.max(0, Number(loan.outstanding_principal) - totalPrincipalPaid - remaining));
  const newOutInt = round4(Math.max(0, Number(loan.outstanding_interest) - totalInterestPaid));
  const newLoanStatus = newOutPrin <= 0.004 && newOutInt <= 0.004 ? 'closed' : 'active';

  await client.query(
    `UPDATE loan_accounts SET outstanding_principal = $1, outstanding_interest = $2, status = $3 WHERE id = $4`,
    [newOutPrin, newOutInt, newLoanStatus, loan.id]
  );

  if (newLoanStatus === 'closed') {
    await client.query("UPDATE member_accounts SET status = 'closed', closing_date = CURRENT_DATE WHERE id = $1", [
      loan.member_account_id,
    ]);
  }

  return { loan: await get(client, ctx.societyId, loan.id), receipt };
}

module.exports = {
  listApplications,
  apply,
  decideApplication,
  disburse,
  list,
  get,
  repay,
};
