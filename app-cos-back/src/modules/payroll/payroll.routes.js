'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const { postJournal, ledgerId } = require('../accounting/journal.service');
const { nextNumber } = require('../numbering/number-sequence.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');
const { notFound, conflict } = require('../../utils/errors');

const router = express.Router();
router.use(authenticate);

// ---- Departments & Designations ------------------------------------------
router.get(
  '/departments',
  requirePermission('payroll:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      'SELECT * FROM departments WHERE society_id = $1 ORDER BY name_en',
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/departments',
  requirePermission('payroll:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(150),
        nameBn: z.string().trim().max(150).optional(),
        description: z.string().trim().max(500).optional(),
      })
      .parse(req.body);
    const { rows } = await db.query(
      `INSERT INTO departments (society_id, name_en, name_bn, description, status)
       VALUES ($1,$2,$3,$4,'active') RETURNING *`,
      [req.ctx.societyId, body.nameEn, body.nameBn || body.nameEn, body.description || '']
    );
    created(res, rows[0]);
  })
);

router.get(
  '/designations',
  requirePermission('payroll:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      'SELECT * FROM designations WHERE society_id = $1 ORDER BY name_en',
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/designations',
  requirePermission('payroll:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(150),
        nameBn: z.string().trim().max(150).optional(),
        description: z.string().trim().max(500).optional(),
      })
      .parse(req.body);
    const { rows } = await db.query(
      `INSERT INTO designations (society_id, name_en, name_bn, description)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [req.ctx.societyId, body.nameEn, body.nameBn || body.nameEn, body.description || '']
    );
    created(res, rows[0]);
  })
);

// ---- Employees -----------------------------------------------------------
router.get(
  '/employees',
  requirePermission('payroll:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT e.*, d.name_en AS department_name, g.name_en AS designation_name, b.branch_code
         FROM employees e
         LEFT JOIN departments d ON d.id = e.department_id
         LEFT JOIN designations g ON g.id = e.designation_id
         LEFT JOIN branches b ON b.id = e.branch_id
        WHERE e.society_id = $1
        ORDER BY e.employee_code`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/employees',
  requirePermission('payroll:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(200),
        nameBn: z.string().trim().max(200).optional(),
        gender: z.enum(['male', 'female', 'other']).optional(),
        nidNumber: z.string().trim().min(4).max(50),
        phone: z.string().trim().min(6).max(20),
        email: z.string().trim().email().optional(),
        departmentId: z.string().uuid(),
        designationId: z.string().uuid(),
        basicSalary: z.coerce.number().min(0),
        employmentType: z.enum(['permanent', 'contractual']).optional(),
      })
      .parse(req.body);

    const { rows: cnt } = await db.query(
      'SELECT COUNT(*)::int AS cnt FROM employees WHERE society_id = $1',
      [req.ctx.societyId]
    );
    const code = `EMP-${String(cnt[0].cnt + 1).padStart(4, '0')}`;

    const { rows } = await db.query(
      `INSERT INTO employees (society_id, branch_id, employee_code, name_en, name_bn, father_name, mother_name,
         gender, date_of_birth, nid_number, phone, email, address, department_id, designation_id,
         joining_date, employment_type, basic_salary, status)
       VALUES ($1,$2,$3,$4,$5,'','',$6,'1990-01-01',$7,$8,$9,'',$10,$11,CURRENT_DATE,$12,$13,'active')
       RETURNING *`,
      [
        req.ctx.societyId,
        req.ctx.branchId,
        code,
        body.nameEn,
        body.nameBn || body.nameEn,
        body.gender || 'male',
        body.nidNumber,
        body.phone,
        body.email || '',
        body.departmentId,
        body.designationId,
        body.employmentType || 'permanent',
        body.basicSalary,
      ]
    );
    created(res, rows[0]);
  })
);

// ---- Expenses ------------------------------------------------------------
router.get(
  '/expenses',
  requirePermission('expenses:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT ex.*, c.name_en AS category_name
         FROM expenses ex
         LEFT JOIN expense_categories c ON c.id = ex.category_id
        WHERE ex.society_id = $1
        ORDER BY ex.expense_date DESC, ex.expense_no DESC
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.get(
  '/expense-categories',
  requirePermission('expenses:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      'SELECT * FROM expense_categories WHERE society_id = $1 ORDER BY name_en',
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/expense-categories',
  requirePermission('expenses:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(150),
        accountId: z.string().uuid(),
        description: z.string().trim().max(300).optional(),
      })
      .parse(req.body);
    const { rows } = await db.query(
      `INSERT INTO expense_categories (society_id, name_en, name_bn, account_id, description, is_active)
       VALUES ($1,$2,$2,$3,$4,true) RETURNING *`,
      [req.ctx.societyId, body.nameEn, body.accountId, body.description || '']
    );
    created(res, rows[0]);
  })
);

router.post(
  '/expenses',
  requirePermission('expenses:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        categoryId: z.string().uuid(),
        payeeName: z.string().trim().min(2).max(200),
        description: z.string().trim().min(2).max(500),
        amount: z.coerce.number().positive(),
        paymentMethodId: z.string().uuid().optional(),
      })
      .parse(req.body);

    const expense = await db.withTransaction(async (client) => {
      const { rows: cats } = await client.query(
        'SELECT * FROM expense_categories WHERE id = $1 AND society_id = $2',
        [body.categoryId, req.ctx.societyId]
      );
      if (!cats.length) throw notFound('Expense category not found');

      let pmId = body.paymentMethodId;
      if (!pmId) {
        const { rows: pms } = await client.query(
          'SELECT id FROM payment_methods WHERE society_id = $1 ORDER BY code LIMIT 1',
          [req.ctx.societyId]
        );
        pmId = pms[0]?.id;
      }

      const expNo = await nextNumber(client, { societyId: req.ctx.societyId, documentType: 'EXPENSE' });
      const cash = await ledgerId(client, req.ctx.societyId, '1100');

      const journal = await postJournal(client, {
        societyId: req.ctx.societyId,
        branchId: req.ctx.branchId,
        userId: req.ctx.userId,
        journalType: 'payment',
        referenceType: 'expense',
        narration: `Expense ${expNo}: ${body.description}`,
        lines: [
          { accountId: cats[0].account_id, debit: body.amount, credit: 0, description: body.description },
          { accountId: cash, debit: 0, credit: body.amount, description: `Paid to ${body.payeeName}` },
        ],
        ip: req.ip,
      });

      const { rows } = await client.query(
        `INSERT INTO expenses (society_id, branch_id, expense_no, category_id, expense_date, payee_name,
           description, amount, payment_method_id, journal_entry_id, receipt_path, status, created_by, approved_by, paid_at)
         VALUES ($1,$2,$3,$4,CURRENT_DATE,$5,$6,$7,$8,$9,'','paid',$10,$10,now()) RETURNING *`,
        [
          req.ctx.societyId, req.ctx.branchId, expNo, body.categoryId, body.payeeName,
          body.description, body.amount, pmId, journal.id, req.ctx.userId,
        ]
      );
      return rows[0];
    });
    created(res, expense);
  })
);

// ---- Salary Periods & Slips ----------------------------------------------
router.get(
  '/periods',
  requirePermission('payroll:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      'SELECT * FROM salary_periods WHERE society_id = $1 ORDER BY start_date DESC LIMIT 24',
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/periods/run',
  requirePermission('payroll:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        periodName: z.string().trim().min(2).max(100),
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .parse(req.body);

    const result = await db.withTransaction(async (client) => {
      const { rows: emps } = await client.query(
        "SELECT * FROM employees WHERE society_id = $1 AND status = 'active'",
        [req.ctx.societyId]
      );
      if (!emps.length) throw conflict('No active employees to run payroll for');

      const totalNet = emps.reduce((s, e) => s + Number(e.basic_salary), 0);
      const { rows: periods } = await client.query(
        `INSERT INTO salary_periods (society_id, branch_id, period_name, start_date, end_date,
           payment_date, status)
         VALUES ($1,$2,$3,$4,$5,CURRENT_DATE,'paid') RETURNING *`,
        [req.ctx.societyId, req.ctx.branchId, body.periodName, body.startDate, body.endDate]
      );
      const period = periods[0];

      const slipIds = [];
      for (const emp of emps) {
        const { rows: slips } = await client.query(
          `INSERT INTO salary_slips (society_id, branch_id, salary_period_id, employee_id,
             basic_salary, total_earnings, total_deductions, net_salary, payment_status, paid_at)
           VALUES ($1,$2,$3,$4,$5,$5,0,$5,'paid',now()) RETURNING id`,
          [req.ctx.societyId, emp.branch_id, period.id, emp.id, emp.basic_salary]
        );
        slipIds.push(slips[0].id);
      }

      if (totalNet > 0) {
        const salExpense = await ledgerId(client, req.ctx.societyId, '5100');
        const cash = await ledgerId(client, req.ctx.societyId, '1100');
        const journal = await postJournal(client, {
          societyId: req.ctx.societyId,
          branchId: req.ctx.branchId,
          userId: req.ctx.userId,
          journalType: 'payment',
          sourceType: 'salary_period',
          sourceId: period.id,
          narration: `Payroll ${body.periodName} (${emps.length} staff)`,
          lines: [
            { accountId: salExpense, debit: totalNet, credit: 0, description: 'Salaries & allowances' },
            { accountId: cash, debit: 0, credit: totalNet, description: 'Payroll paid in cash' },
          ],
          ip: req.ip,
        });

        await client.query(
          'UPDATE salary_slips SET journal_entry_id = $1 WHERE salary_period_id = $2',
          [journal.id, period.id]
        );
      }

      return period;
    });

    created(res, result);
  })
);

module.exports = router;
