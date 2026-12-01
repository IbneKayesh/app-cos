'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const userService = require('./user.service');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

const createSchema = z.object({
  name: z.string().trim().min(2).max(200),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(8).max(100),
  branchId: z.string().uuid().optional(),
  roleId: z.string().uuid().optional(),
  preferredLanguage: z.enum(['en', 'bn']).optional(),
});

router.get(
  '/',
  requirePermission('users:view'),
  asyncHandler(async (req, res) => {
    ok(res, await userService.list(req.ctx.societyId));
  })
);

router.get(
  '/roles',
  requirePermission('users:view'),
  asyncHandler(async (req, res) => {
    ok(res, await userService.listRoles(req.ctx.societyId));
  })
);

router.post(
  '/',
  requirePermission('users:create'),
  asyncHandler(async (req, res) => {
    const body = createSchema.parse(req.body);
    created(
      res,
      await db.withTransaction((client) => userService.create(client, { ...req.ctx, ip: req.ip }, body))
    );
  })
);

router.patch(
  '/:id/active',
  requirePermission('users:update'),
  asyncHandler(async (req, res) => {
    const body = z.object({ isActive: z.boolean() }).parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        userService.toggleActive(client, { ...req.ctx, ip: req.ip }, req.params.id, body.isActive)
      )
    );
  })
);

module.exports = router;
