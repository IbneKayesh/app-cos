'use strict';

const express = require('express');
const db = require('../../config/db');
const { ok } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get(
  '/summary',
  requirePermission('reports:view'),
  asyncHandler(async (req, res) => {
    const societyId = req.ctx.societyId;

    const [members, accounts, loans, incomeExpense] = await Promise.all([
      db.query(
        `SELECT COUNT(*)::int AS total_members,
                COALESCE(SUM(share_count), 0)::int AS total_shares
           FROM members WHERE society_id = $1 AND status = 'active'`,
        [societyId]
      ),
      db.query(
        `SELECT p.product_category,
                COUNT(DISTINCT a.id)::int AS account_count,
                COALESCE(SUM(td.credit_amount - td.debit_amount), 0) AS total_balance
           FROM member_accounts a
           JOIN product_types p ON p.id = a.product_type_id
           LEFT JOIN transaction_details td ON td.member_account_id = a.id
          WHERE a.society_id = $1 AND a.status = 'active'
          GROUP BY p.product_category`,
        [societyId]
      ),
      db.query(
        `SELECT COUNT(*)::int AS active_loans,
                COALESCE(SUM(outstanding_principal), 0) AS outstanding_principal,
                COALESCE(SUM(outstanding_interest), 0) AS outstanding_interest
           FROM loan_accounts WHERE society_id = $1 AND status = 'active'`,
        [societyId]
      ),
      db.query(
        `SELECT c.account_type,
                COALESCE(SUM(CASE WHEN c.account_type = 'INCOME' THEN l.credit_amount - l.debit_amount
                                  ELSE l.debit_amount - l.credit_amount END), 0) AS net_amount
           FROM chart_of_accounts c
           LEFT JOIN journal_lines l ON l.account_id = c.id
           LEFT JOIN journal_entries j ON j.id = l.journal_entry_id AND j.status = 'posted'
          WHERE c.society_id = $1 AND c.account_type IN ('INCOME', 'EXPENSE') AND c.is_group = false
          GROUP BY c.account_type`,
        [societyId]
      ),
    ]);

    ok(res, {
      members: members.rows[0],
      deposits: accounts.rows,
      loans: loans.rows[0],
      incomeExpense: incomeExpense.rows,
    });
  })
);

router.get(
  '/overdue-loans',
  requirePermission('reports:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT ls.id, ls.installment_no, ls.due_date, ls.total_due, ls.paid_amount,
              a.account_no, m.member_no, m.name_en AS member_name, m.phone
         FROM loan_schedules ls
         JOIN loan_accounts la ON la.id = ls.loan_account_id
         JOIN member_accounts a ON a.id = la.member_account_id
         JOIN members m ON m.id = a.member_id
        WHERE ls.society_id = $1
          AND ls.status <> 'paid'
          AND ls.due_date < CURRENT_DATE
        ORDER BY ls.due_date ASC
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

module.exports = router;
