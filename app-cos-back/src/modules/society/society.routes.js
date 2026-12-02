'use strict';

const express = require('express');
const { z } = require('zod');

const societyService = require('./society.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const db = require('../../config/db');
const { ok, created } = require('../../utils/response');

const router = express.Router();
router.use(authenticate);

router.get(
  '/',
  requirePermission('settings:view', 'members:view'),
  asyncHandler(async (req, res) => {
    ok(res, await societyService.getProfile(req.ctx.societyId));
  })
);

router.patch(
  '/',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(200).optional(),
        nameBn: z.string().trim().max(200).optional(),
        email: z.string().email().optional(),
        phone: z.string().trim().max(20).optional(),
        addressEn: z.string().max(1000).optional(),
        addressBn: z.string().max(1000).optional(),
        logo: z.string().max(1000).optional(),
        financialYearStart: z.coerce.number().int().min(1).max(12).optional(),
        status: z.enum(['active', 'suspended', 'closed']).optional(),
      })
      .parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        societyService.updateProfile(client, { ...req.ctx, ip: req.ip }, body)
      )
    );
  })
);

router.get(
  '/branches',
  requirePermission('settings:view', 'members:view'),
  asyncHandler(async (req, res) => {
    const rows = await societyService.listBranches(req.ctx.societyId);
    ok(res, rows, { count: rows.length });
  })
);

const branchSchema = z.object({
  branchCode: z.string().trim().min(2).max(30),
  nameEn: z.string().trim().min(2).max(200),
  nameBn: z.string().trim().max(200).optional(),
  managerId: z.string().uuid().nullable().optional(),
  phone: z.string().trim().max(20).optional(),
  email: z.string().email().optional().or(z.literal('')),
  addressEn: z.string().max(1000).optional(),
  addressBn: z.string().max(1000).optional(),
  openingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

router.post(
  '/branches',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = branchSchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        societyService.createBranch(client, { ...req.ctx, ip: req.ip }, body)
      )
    );
  })
);

router.patch(
  '/branches/:id',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = branchSchema.partial().parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        societyService.updateBranch(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.get(
  '/settings',
  requirePermission('settings:view'),
  asyncHandler(async (req, res) => {
    const rows = await societyService.listSettings(req.ctx.societyId);
    ok(res, rows, { count: rows.length });
  })
);

router.put(
  '/settings/:key',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({ value: z.any(), description: z.string().max(500).optional() })
      .parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        societyService.upsertSetting(client, { ...req.ctx, ip: req.ip }, req.params.key, body)
      )
    );
  })
);

router.get(
  '/financial-years',
  requirePermission('settings:view', 'accounting:view'),
  asyncHandler(async (req, res) => {
    const rows = await societyService.listFinancialYears(req.ctx.societyId);
    ok(res, rows, { count: rows.length });
  })
);

router.post(
  '/financial-years',
  requirePermission('settings:update', 'accounting:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        yearName: z.string().trim().min(4).max(30),
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        isCurrent: z.boolean().optional(),
      })
      .parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        societyService.createFinancialYear(client, { ...req.ctx, ip: req.ip }, body)
      )
    );
  })
);

module.exports = router;
