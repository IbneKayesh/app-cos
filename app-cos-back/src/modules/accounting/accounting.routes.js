'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const { postJournal } = require('./journal.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');
const { conflict } = require('../../utils/errors');

const router = express.Router();
router.use(authenticate);

const HEADS = ['ASSET', 'LIABILITY', 'EQUITY', 'INCOME', 'EXPENSE'];

router.get(
  '/coa',
  requirePermission('accounting:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT id, parent_id, account_code, name_en, name_bn, account_type, normal_balance,
              is_group, is_system_account, is_active
         FROM chart_of_accounts
        WHERE society_id = $1
        ORDER BY account_code`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/coa',
  requirePermission('accounting:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        accountCode: z.string().trim().min(2).max(30),
        nameEn: z.string().trim().min(2).max(150),
        nameBn: z.string().trim().max(150).optional(),
        accountType: z.enum(HEADS),
        parentId: z.string().uuid().optional(),
        isGroup: z.boolean().optional(),
      })
      .parse(req.body);

    const normalBalance = ['ASSET', 'EXPENSE'].includes(body.accountType) ? 'DEBIT' : 'CREDIT';

    const existing = await db.query(
      'SELECT id FROM chart_of_accounts WHERE society_id = $1 AND account_code = $2',
      [req.ctx.societyId, body.accountCode]
    );
    if (existing.rows.length) throw conflict(`Account code ${body.accountCode} already exists`);

    const { rows } = await db.query(
      `INSERT INTO chart_of_accounts (society_id, parent_id, account_code, name_en, name_bn,
         account_type, normal_balance, is_group, is_system_account, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,false,true) RETURNING *`,
      [
        req.ctx.societyId,
        body.parentId || null,
        body.accountCode,
        body.nameEn,
        body.nameBn || body.nameEn,
        body.accountType,
        normalBalance,
        Boolean(body.isGroup),
      ]
    );
    created(res, rows[0]);
  })
);

router.get(
  '/journals',
  requirePermission('accounting:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT j.id, j.journal_no, j.journal_date, j.journal_type, j.source_type, j.source_id, j.narration,
              j.total_debit, j.total_credit, j.status, j.posted_at
         FROM journal_entries j
        WHERE j.society_id = $1
        ORDER BY j.journal_date DESC, j.created_at DESC
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/journals',
  requirePermission('accounting:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        narration: z.string().trim().min(2).max(500),
        journalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        lines: z
          .array(
            z.object({
              accountId: z.string().uuid(),
              debit: z.coerce.number().min(0),
              credit: z.coerce.number().min(0),
              description: z.string().trim().max(300).optional(),
            })
          )
          .min(2),
      })
      .parse(req.body);

    const journal = await db.withTransaction((client) =>
      postJournal(client, {
        societyId: req.ctx.societyId,
        branchId: req.ctx.branchId,
        userId: req.ctx.userId,
        journalType: 'journal',
        journalDate: body.journalDate,
        narration: body.narration,
        lines: body.lines,
        ip: req.ip,
      })
    );
    created(res, journal);
  })
);

router.get(
  '/trial-balance',
  requirePermission('accounting:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT c.id, c.account_code, c.name_en, c.account_type, c.normal_balance, c.is_group,
              COALESCE(SUM(CASE WHEN j.id IS NOT NULL THEN l.debit ELSE 0 END), 0) AS total_debit,
              COALESCE(SUM(CASE WHEN j.id IS NOT NULL THEN l.credit ELSE 0 END), 0) AS total_credit
         FROM chart_of_accounts c
         LEFT JOIN journal_lines l ON l.account_id = c.id
         LEFT JOIN journal_entries j ON j.id = l.journal_entry_id AND j.status = 'posted' AND j.society_id = $1
        WHERE c.society_id = $1 AND c.is_group = false
        GROUP BY c.id, c.account_code, c.name_en, c.account_type, c.normal_balance, c.is_group
        ORDER BY c.account_code`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

module.exports = router;
