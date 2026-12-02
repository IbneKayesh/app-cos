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
const { notFound, unprocessable } = require('../../utils/errors');

const router = express.Router();
router.use(authenticate);

router.get(
  '/categories',
  requirePermission('income:view', 'expenses:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT c.*, a.account_code, a.name_en AS account_name
         FROM income_categories c
         LEFT JOIN chart_of_accounts a ON a.id = c.account_id
        WHERE c.society_id = $1
        ORDER BY c.name_en`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/categories',
  requirePermission('income:create', 'expenses:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(150),
        nameBn: z.string().trim().max(150).optional(),
        accountId: z.string().uuid(),
        description: z.string().trim().max(500).optional(),
      })
      .parse(req.body);

    const { rows: accounts } = await db.query(
      "SELECT id, account_type FROM chart_of_accounts WHERE id = $1 AND society_id = $2 AND is_group = false",
      [body.accountId, req.ctx.societyId]
    );
    if (!accounts.length) throw notFound('Income ledger account not found');
    if (accounts[0].account_type !== 'INCOME') {
      throw unprocessable('Income categories must map to an INCOME ledger');
    }

    const { rows } = await db.query(
      `INSERT INTO income_categories (society_id, parent_id, name_en, name_bn, account_id, description, is_active)
       VALUES ($1,NULL,$2,$3,$4,$5,true) RETURNING *`,
      [req.ctx.societyId, body.nameEn, body.nameBn || body.nameEn, body.accountId, body.description || '']
    );
    created(res, rows[0]);
  })
);

router.get(
  '/',
  requirePermission('income:view', 'expenses:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT e.*, c.name_en AS category_name
         FROM income_entries e
         LEFT JOIN income_categories c ON c.id = e.category_id
        WHERE e.society_id = $1
        ORDER BY e.income_date DESC, e.income_no DESC
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/',
  requirePermission('income:create', 'expenses:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        categoryId: z.string().uuid(),
        receivedFrom: z.string().trim().min(2).max(200),
        description: z.string().trim().min(2).max(500),
        amount: z.coerce.number().positive(),
        paymentMethodId: z.string().uuid().optional(),
        incomeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .parse(req.body);

    const income = await db.withTransaction(async (client) => {
      const { rows: categories } = await client.query(
        'SELECT * FROM income_categories WHERE id = $1 AND society_id = $2',
        [body.categoryId, req.ctx.societyId]
      );
      const category = categories[0];
      if (!category) throw notFound('Income category not found');

      let method = null;
      if (body.paymentMethodId) {
        const { rows } = await client.query(
          'SELECT id, code FROM payment_methods WHERE id = $1 AND society_id = $2',
          [body.paymentMethodId, req.ctx.societyId]
        );
        method = rows[0];
        if (!method) throw notFound('Payment method not found');
      } else {
        const { rows } = await client.query(
          'SELECT id, code FROM payment_methods WHERE society_id = $1 ORDER BY code LIMIT 1',
          [req.ctx.societyId]
        );
        method = rows[0];
      }
      if (!method) throw unprocessable('Configure a payment method before recording income');

      const cash = await ledgerId(
        client,
        req.ctx.societyId,
        method.code && method.code !== 'CASH' ? '1110' : '1100'
      );
      const incomeNo = await nextNumber(client, {
        societyId: req.ctx.societyId,
        documentType: 'INCOME',
      });

      const journal = await postJournal(client, {
        societyId: req.ctx.societyId,
        branchId: req.ctx.branchId,
        userId: req.ctx.userId,
        journalDate: body.incomeDate,
        journalType: 'receipt',
        sourceType: 'income',
        narration: `Income ${incomeNo}: ${body.description}`,
        lines: [
          { accountId: cash, debit: body.amount, credit: 0, description: `Received from ${body.receivedFrom}` },
          { accountId: category.account_id, debit: 0, credit: body.amount, description: body.description },
        ],
        ip: req.ip,
      });

      const { rows } = await client.query(
        `INSERT INTO income_entries (society_id, branch_id, income_no, category_id, income_date,
           received_from, description, amount, payment_method_id, journal_entry_id, status, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'received',$11) RETURNING *`,
        [
          req.ctx.societyId,
          req.ctx.branchId,
          incomeNo,
          body.categoryId,
          body.incomeDate || new Date().toISOString().slice(0, 10),
          body.receivedFrom,
          body.description,
          body.amount,
          method.id,
          journal.id,
          req.ctx.userId,
        ]
      );
      return rows[0];
    });

    created(res, income);
  })
);

module.exports = router;
