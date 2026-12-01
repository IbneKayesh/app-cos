'use strict';

const express = require('express');
const { z } = require('zod');

const auditService = require('./audit.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const { ok } = require('../../utils/response');

const router = express.Router();

router.use(authenticate);

const querySchema = z.object({
  module: z.string().optional(),
  table: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

router.get(
  '/',
  requirePermission('users:view', 'settings:view'),
  asyncHandler(async (req, res) => {
    const query = querySchema.parse(req.query);
    const rows = await auditService.list({
      societyId: req.ctx.societyId,
      module: query.module || null,
      tableName: query.table || null,
      limit: query.limit || 50,
      offset: query.offset || 0,
    });
    ok(res, rows, { count: rows.length });
  })
);

module.exports = router;
