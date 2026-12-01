'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const loanService = require('./loan.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

const applySchema = z.object({
  memberId: z.string().uuid(),
  productTypeId: z.string().uuid(),
  requestedAmount: z.coerce.number().positive(),
  requestedDuration: z.coerce.number().int().positive().max(600),
  purpose: z.string().trim().max(500).optional(),
  proposedInterestRate: z.coerce.number().min(0).max(1).optional(),
});

const decideSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  approvedAmount: z.coerce.number().positive().optional(),
  approvedRate: z.coerce.number().min(0).max(1).optional(),
  remarks: z.string().trim().max(500).optional(),
});

router.get(
  '/applications',
  requirePermission('loans:view'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await loanService.listApplications({
        societyId: req.ctx.societyId,
        memberId: req.query.memberId || null,
        status: req.query.status || null,
      })
    );
  })
);

router.post(
  '/applications',
  requirePermission('loans:create'),
  asyncHandler(async (req, res) => {
    const body = applySchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) => loanService.apply(client, { ...req.ctx, ip: req.ip }, body))
    );
  })
);

router.post(
  '/applications/:id/decide',
  requirePermission('loans:approve'),
  asyncHandler(async (req, res) => {
    const body = decideSchema.parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        loanService.decideApplication(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.get(
  '/',
  requirePermission('loans:view'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await loanService.list({
        societyId: req.ctx.societyId,
        memberId: req.query.memberId || null,
        status: req.query.status || null,
      })
    );
  })
);

router.get(
  '/:id',
  requirePermission('loans:view'),
  asyncHandler(async (req, res) => {
    ok(res, await loanService.get(db, req.ctx.societyId, req.params.id));
  })
);

router.post(
  '/:id/disburse',
  requirePermission('loans:approve'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        deductions: z.coerce.number().min(0).optional(),
        paymentMethod: z.string().trim().max(30).optional(),
      })
      .parse(req.body ?? {});
    ok(
      res,
      await db.withTransaction((client) =>
        loanService.disburse(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/repay',
  requirePermission('loans:create'),
  asyncHandler(async (req, res) => {
    const body = z.object({ amount: z.coerce.number().positive() }).parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        loanService.repay(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

module.exports = router;
