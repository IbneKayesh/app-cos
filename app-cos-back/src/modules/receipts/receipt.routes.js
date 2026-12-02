'use strict';

const express = require('express');
const db = require('../../config/db');
const receiptService = require('./receipt.service');
const { ok } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get(
  '/',
  requirePermission('savings:view', 'collections:view', 'accounts:view'),
  asyncHandler(async (req, res) => {
    const rows = await receiptService.list({ societyId: req.ctx.societyId });
    ok(res, rows, { count: rows.length });
  })
);

router.get(
  '/:id',
  requirePermission('savings:view', 'collections:view', 'accounts:view'),
  asyncHandler(async (req, res) => {
    ok(res, await receiptService.get({ societyId: req.ctx.societyId, receiptId: req.params.id }));
  })
);

router.post(
  '/:id/print',
  requirePermission('savings:create', 'collections:create'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await db.withTransaction((client) =>
        receiptService.registerPrint(client, {
          societyId: req.ctx.societyId,
          userId: req.ctx.userId,
          receiptId: req.params.id,
          ip: req.ip,
        })
      )
    );
  })
);

module.exports = router;
