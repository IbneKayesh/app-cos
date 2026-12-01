'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const fdrService = require('./fdr.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

const openSchema = z.object({
  memberId: z.string().uuid(),
  productTypeId: z.string().uuid(),
  principalAmount: z.coerce.number().positive(),
  durationMonths: z.coerce.number().int().positive().max(600),
  profitRate: z.coerce.number().min(0).max(1).optional(),
  payoutFrequency: z.enum(['at_maturity', 'monthly', 'quarterly']).optional(),
  compoundingFrequency: z.enum(['monthly', 'quarterly', 'yearly']).optional(),
  autoRenew: z.boolean().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

router.get(
  '/',
  requirePermission('fdr:view'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await fdrService.list({
        societyId: req.ctx.societyId,
        memberId: req.query.memberId || null,
        status: req.query.status || null,
      })
    );
  })
);

router.get(
  '/:id',
  requirePermission('fdr:view'),
  asyncHandler(async (req, res) => {
    ok(res, await fdrService.get(db, req.ctx.societyId, req.params.id));
  })
);

router.post(
  '/',
  requirePermission('fdr:create'),
  asyncHandler(async (req, res) => {
    const body = openSchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) => fdrService.open(client, { ...req.ctx, ip: req.ip }, body))
    );
  })
);

router.post(
  '/:id/profit',
  requirePermission('fdr:update'),
  asyncHandler(async (req, res) => {
    const body = z.object({ scheduleId: z.string().uuid().optional() }).parse(req.body ?? {});
    ok(
      res,
      await db.withTransaction((client) => fdrService.payProfit(client, { ...req.ctx, ip: req.ip }, req.params.id, body))
    );
  })
);

router.post(
  '/:id/renew',
  requirePermission('fdr:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        durationMonths: z.coerce.number().int().positive().max(600).optional(),
        profitRate: z.coerce.number().min(0).max(1).optional(),
      })
      .parse(req.body ?? {});
    ok(
      res,
      await db.withTransaction((client) => fdrService.renew(client, { ...req.ctx, ip: req.ip }, req.params.id, body))
    );
  })
);

router.post(
  '/:id/withdraw',
  requirePermission('fdr:approve'),
  asyncHandler(async (req, res) => {
    const body = z.object({ reason: z.string().trim().max(300).optional() }).parse(req.body ?? {});
    ok(
      res,
      await db.withTransaction((client) =>
        fdrService.withdraw(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

module.exports = router;
