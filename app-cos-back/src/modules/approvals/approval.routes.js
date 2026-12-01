'use strict';

const express = require('express');
const { z } = require('zod');

const approvalService = require('./approval.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const db = require('../../config/db');
const { ok } = require('../../utils/response');

const router = express.Router();

router.use(authenticate);

const listQuery = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'returned']).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

router.get(
  '/requests',
  requirePermission('approvals:view'),
  asyncHandler(async (req, res) => {
    const query = listQuery.parse(req.query);
    const rows = await approvalService.list({
      societyId: req.ctx.societyId,
      status: query.status || null,
      limit: query.limit || 50,
      offset: query.offset || 0,
    });
    ok(res, rows, { count: rows.length });
  })
);

const startSchema = z.object({
  module: z.string().min(1),
  referenceType: z.string().min(1),
  referenceId: z.string().uuid(),
  amount: z.coerce.number().min(0).default(0),
  branchId: z.string().uuid().optional(),
});

router.post(
  '/requests',
  requirePermission('approvals:create'),
  asyncHandler(async (req, res) => {
    const body = startSchema.parse(req.body);
    const created = await db.withTransaction((client) =>
      approvalService.startRequest(client, {
        societyId: req.ctx.societyId,
        branchId: body.branchId || req.ctx.branchId,
        userId: req.ctx.userId,
        module: body.module,
        referenceType: body.referenceType,
        referenceId: body.referenceId,
        amount: body.amount,
        ip: req.ip,
      })
    );
    ok(res, created, null, 201);
  })
);

const actionSchema = z.object({
  decision: z.enum(['approved', 'rejected', 'returned']),
  remarks: z.string().max(2000).optional(),
});

router.post(
  '/requests/:id/actions',
  requirePermission('approvals:approve'),
  asyncHandler(async (req, res) => {
    const body = actionSchema.parse(req.body);
    const updated = await db.withTransaction((client) =>
      approvalService.act(client, {
        societyId: req.ctx.societyId,
        requestId: req.params.id,
        userId: req.ctx.userId,
        decision: body.decision,
        remarks: body.remarks || null,
        ip: req.ip,
      })
    );
    ok(res, updated);
  })
);

module.exports = router;
