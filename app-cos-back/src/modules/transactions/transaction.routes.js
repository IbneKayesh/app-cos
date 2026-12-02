'use strict';

const express = require('express');
const { z } = require('zod');

const db = require('../../config/db');
const transactionService = require('./transaction.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const { ok, paginated } = require('../../utils/response');

const router = express.Router();
router.use(authenticate);

const listQuery = z.object({
  memberId: z.string().uuid().optional(),
  accountId: z.string().uuid().optional(),
  type: z.string().trim().max(50).optional(),
  status: z.string().trim().max(30).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

router.get(
  '/',
  requirePermission('transactions:view'),
  asyncHandler(async (req, res) => {
    const query = listQuery.parse(req.query);
    const result = await transactionService.list({
      societyId: req.ctx.societyId,
      memberId: query.memberId || null,
      accountId: query.accountId || null,
      transactionType: query.type || null,
      status: query.status || null,
      from: query.from || null,
      to: query.to || null,
      page: query.page,
      pageSize: query.pageSize,
    });
    paginated(res, result.rows, { page: result.page, pageSize: result.pageSize, total: result.total });
  })
);

router.get(
  '/:id',
  requirePermission('transactions:view'),
  asyncHandler(async (req, res) => {
    ok(res, await transactionService.get({ societyId: req.ctx.societyId, transactionId: req.params.id }));
  })
);

router.post(
  '/:id/reverse',
  requirePermission('transactions:approve'),
  asyncHandler(async (req, res) => {
    const body = z.object({ reason: z.string().trim().min(3).max(500) }).parse(req.body);
    const result = await db.withTransaction((client) =>
      transactionService.reverse(client, {
        societyId: req.ctx.societyId,
        branchId: req.ctx.branchId,
        userId: req.ctx.userId,
        transactionId: req.params.id,
        reason: body.reason,
        ip: req.ip,
      })
    );
    ok(res, result);
  })
);

module.exports = router;
