'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const collectionService = require('./collection.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get(
  '/payment-methods',
  requirePermission('collections:view'),
  asyncHandler(async (req, res) => {
    ok(res, await collectionService.listPaymentMethods(req.ctx.societyId));
  })
);

router.get(
  '/batches',
  requirePermission('collections:view'),
  asyncHandler(async (req, res) => {
    ok(res, await collectionService.listBatches(req.ctx.societyId));
  })
);

router.get(
  '/',
  requirePermission('collections:view'),
  asyncHandler(async (req, res) => {
    ok(res, await collectionService.listCollections(req.ctx.societyId, req.query.batchId || null));
  })
);

router.post(
  '/',
  requirePermission('collections:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        memberAccountId: z.string().uuid(),
        amount: z.coerce.number().positive(),
        paymentMethod: z.string().trim().max(30).optional(),
      })
      .parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        collectionService.recordCollection(client, { ...req.ctx, ip: req.ip }, body)
      )
    );
  })
);

router.post(
  '/batches/:id/handover',
  requirePermission('collections:approve'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        actualAmount: z.coerce.number().min(0),
        remarks: z.string().trim().max(300).optional(),
      })
      .parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        collectionService.handoverBatch(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

module.exports = router;
