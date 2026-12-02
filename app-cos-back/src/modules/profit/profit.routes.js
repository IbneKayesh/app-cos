'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');
const { notFound } = require('../../utils/errors');

const router = express.Router();
router.use(authenticate);

router.get(
  '/periods',
  requirePermission('profit:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT pp.*, fy.year_name
         FROM profit_periods pp
         LEFT JOIN financial_years fy ON fy.id = pp.financial_year_id
        WHERE pp.society_id = $1
        ORDER BY pp.start_date DESC`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/periods',
  requirePermission('profit:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        financialYearId: z.string().uuid(),
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .parse(req.body);

    const { rows: fy } = await db.query(
      'SELECT id FROM financial_years WHERE id = $1 AND society_id = $2',
      [body.financialYearId, req.ctx.societyId]
    );
    if (!fy.length) throw notFound('Financial year not found');

    const { rows: summary } = await db.query(
      `SELECT
         COALESCE(SUM(CASE WHEN c.account_type = 'INCOME' THEN l.credit - l.debit ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN c.account_type = 'EXPENSE' THEN l.debit - l.credit ELSE 0 END), 0) AS total_expenses
         FROM journal_lines l
         JOIN journal_entries j ON j.id = l.journal_entry_id
         JOIN chart_of_accounts c ON c.id = l.account_id
        WHERE j.society_id = $1 AND j.status = 'posted'
          AND j.journal_date BETWEEN $2 AND $3`,
      [req.ctx.societyId, body.startDate, body.endDate]
    );

    const income = Number(summary[0]?.total_income || 0);
    const expenses = Number(summary[0]?.total_expenses || 0);
    const surplus = Number((income - expenses).toFixed(4));

    const { rows } = await db.query(
      `INSERT INTO profit_periods (society_id, financial_year_id, start_date, end_date,
         total_income, total_expenses, net_surplus, distributable_surplus, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'calculated') RETURNING *`,
      [req.ctx.societyId, body.financialYearId, body.startDate, body.endDate, income, expenses, surplus, Math.max(0, surplus)]
    );
    created(res, rows[0]);
  })
);

router.post(
  '/reserves',
  requirePermission('profit:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        fundCode: z.string().trim().min(2).max(30),
        nameEn: z.string().trim().min(2).max(150),
        nameBn: z.string().trim().max(150).optional(),
        accountId: z.string().uuid(),
        allocationPercentage: z.coerce.number().min(0).max(100),
        isMandatory: z.boolean().optional(),
      })
      .parse(req.body);

    const { rows: accounts } = await db.query(
      'SELECT id FROM chart_of_accounts WHERE id = $1 AND society_id = $2 AND is_group = false',
      [body.accountId, req.ctx.societyId]
    );
    if (!accounts.length) throw notFound('Reserve ledger account not found');

    const { rows } = await db.query(
      `INSERT INTO reserve_funds (society_id, fund_code, name_en, name_bn, account_id,
         allocation_percentage, is_mandatory, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,true) RETURNING *`,
      [
        req.ctx.societyId,
        body.fundCode,
        body.nameEn,
        body.nameBn || body.nameEn,
        body.accountId,
        body.allocationPercentage,
        Boolean(body.isMandatory),
      ]
    );
    created(res, rows[0]);
  })
);

router.get(
  '/reserves',
  requirePermission('profit:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      'SELECT * FROM reserve_funds WHERE society_id = $1 ORDER BY fund_code',
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.get(
  '/calculations',
  requirePermission('profit:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT pc.*, pp.start_date, pp.end_date
         FROM profit_calculations pc
         JOIN profit_periods pp ON pp.id = pc.profit_period_id
        WHERE pc.society_id = $1
        ORDER BY pc.calculated_at DESC`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/calculations',
  requirePermission('profit:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        profitPeriodId: z.string().uuid(),
        calculationMethod: z.enum(['share_based', 'savings_based', 'formula']).default('share_based'),
      })
      .parse(req.body);

    const calc = await db.withTransaction(async (client) => {
      const { rows: periods } = await client.query(
        'SELECT * FROM profit_periods WHERE id = $1 AND society_id = $2',
        [body.profitPeriodId, req.ctx.societyId]
      );
      const period = periods[0];
      if (!period) throw notFound('Profit period not found');

      const { rows: members } = await client.query(
        "SELECT id, share_count FROM members WHERE society_id = $1 AND status = 'active' AND share_count > 0",
        [req.ctx.societyId]
      );

      const totalShares = members.reduce((s, m) => s + Number(m.share_count), 0);
      const distributable = Number(period.distributable_surplus);

      const { rows: calcRows } = await client.query(
        `INSERT INTO profit_calculations (society_id, profit_period_id, calculation_method,
           total_eligible_members, total_eligible_balance, total_calculated_profit, formula_config,
           calculated_by, calculated_at, status)
         VALUES ($1,$2,$3,$4,$5,$6,'{}'::jsonb,$7,now(),'draft') RETURNING *`,
        [req.ctx.societyId, period.id, body.calculationMethod, members.length, totalShares, distributable, req.ctx.userId]
      );
      const calculation = calcRows[0];

      if (totalShares > 0 && distributable > 0) {
        for (const m of members) {
          const shareProfit = Number(((distributable * Number(m.share_count)) / totalShares).toFixed(4));
          await client.query(
            `INSERT INTO profit_allocations (society_id, profit_calculation_id, member_id,
               eligible_share, eligible_savings, allocation_percentage, allocated_amount, approved_amount, payment_status)
             VALUES ($1,$2,$3,$4,0,$5,$6,0,'pending')`,
            [req.ctx.societyId, calculation.id, m.id, m.share_count,
              Number(((Number(m.share_count) / totalShares) * 100).toFixed(6)), shareProfit]
          );
        }
      }
      return calculation;
    });

    created(res, calc);
  })
);

module.exports = router;
