'use strict';

const express = require('express');
const { z } = require('zod');

const productService = require('./product.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const db = require('../../config/db');
const { ok, created } = require('../../utils/response');

const router = express.Router();
router.use(authenticate);

router.get(
  '/',
  requirePermission('settings:view', 'accounts:view'),
  asyncHandler(async (req, res) => {
    const rows = await productService.list(req.ctx.societyId);
    ok(res, rows, { count: rows.length });
  })
);

const productSchema = z.object({
  code: z.string().trim().min(2).max(30),
  nameEn: z.string().trim().min(2).max(150),
  nameBn: z.string().trim().max(150).optional(),
  productCategory: z.enum(['SAVINGS', 'DPS', 'FDR', 'LOAN']),
  description: z.string().trim().max(1000).optional(),
});

router.post(
  '/',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = productSchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) => productService.create(client, { ...req.ctx, ip: req.ip }, body))
    );
  })
);

router.put(
  '/:id',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(150).optional(),
        nameBn: z.string().trim().max(150).optional(),
        description: z.string().trim().max(1000).optional(),
        isActive: z.boolean().optional(),
      })
      .parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        productService.update(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.get(
  '/:id/rules',
  requirePermission('settings:view', 'accounts:view'),
  asyncHandler(async (req, res) => {
    const rows = await productService.listRules(req.ctx.societyId, req.params.id);
    ok(res, rows, { count: rows.length });
  })
);

const ruleSchema = z.object({
  ruleName: z.string().trim().min(2).max(150),
  calculationMethod: z.enum(['flat', 'reducing', 'compound', 'simple']),
  rate: z.coerce.number().min(0).max(1),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'half-yearly', 'yearly']),
  minimumAmount: z.coerce.number().min(0),
  maximumAmount: z.coerce.number().min(0),
  minimumDuration: z.coerce.number().int().min(1),
  maximumDuration: z.coerce.number().int().min(1),
  gracePeriodDays: z.coerce.number().int().min(0).optional(),
  effectiveFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  effectiveTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  configuration: z.record(z.any()).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

router.post(
  '/:id/rules',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = ruleSchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        productService.createRule(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

module.exports = router;
