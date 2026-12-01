'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const dpsService = require('./dps.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

const openSchema = z.object({
  memberId: z.string().uuid(),
  productTypeId: z.string().uuid(),
  installmentAmount: z.coerce.number().positive(),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'half-yearly', 'yearly']).default('monthly'),
  durationMonths: z.coerce.number().int().positive().max(600),
  profitRate: z.coerce.number().min(0).max(1).optional(),
  calculationMethod: z.string().max(50).optional(),
  startDate: z.string().optional(),
});

const collectSchema = z.object({
  amount: z.coerce.number().positive().optional(),
  paymentMethodId: z.string().uuid().optional(),
  scheduleId: z.string().uuid().optional(),
  narration: z.string().trim().max(500).optional(),
});

router.get(
  '/',
  requirePermission('dps:view'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await dpsService.list({
        societyId: req.ctx.societyId,
        memberId: req.query.memberId || null,
        status: req.query.status || null,
      })
    );
  })
);

router.get(
  '/:id',
  requirePermission('dps:view'),
  asyncHandler(async (req, res) => {
    ok(res, await dpsService.get(db, req.ctx.societyId, req.params.id));
  })
);

router.post(
  '/',
  requirePermission('dps:create'),
  asyncHandler(async (req, res) => {
    const body = openSchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) => dpsService.open(client, { ...req.ctx, ip: req.ip }, body))
    );
  })
);

router.post(
  '/:id/collect',
  requirePermission('dps:create'),
  asyncHandler(async (req, res) => {
    const body = collectSchema.parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        dpsService.collect(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/maturity',
  requirePermission('dps:approve'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await db.withTransaction((client) =>
        dpsService.settleMaturity(client, { ...req.ctx, ip: req.ip }, req.params.id)
      )
    );
  })
);

module.exports = router;
