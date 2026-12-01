'use strict';

const express = require('express');
const { z } = require('zod');

const accountService = require('./account.service');
const savingsService = require('../savings/savings.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const db = require('../../config/db');
const { ok, created, paginated } = require('../../utils/response');

const router = express.Router();
router.use(authenticate);

router.get(
  '/',
  requirePermission('accounts:view'),
  asyncHandler(async (req, res) => {
    const query = z
      .object({
        memberId: z.string().uuid().optional(),
        status: z.string().max(30).optional(),
        page: z.coerce.number().int().min(1).default(1),
        pageSize: z.coerce.number().int().min(1).max(100).default(20),
      })
      .parse(req.query);

    const result = await accountService.list({
      societyId: req.ctx.societyId,
      memberId: query.memberId || null,
      status: query.status || null,
      page: query.page,
      pageSize: query.pageSize,
    });
    paginated(res, result.rows, { page: result.page, pageSize: result.pageSize, total: result.total });
  })
);

const openSchema = z.object({
  memberId: z.string().uuid(),
  productTypeId: z.string().uuid(),
  accountName: z.string().trim().max(150).optional(),
  branchId: z.string().uuid().optional(),
  openingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  ledgerAccountId: z.string().uuid().optional(),
  minimumBalance: z.coerce.number().min(0).optional(),
  openingDeposit: z.coerce.number().min(0).optional(),
  profitRate: z.coerce.number().min(0).max(1).optional(),
  profitCalculationMethod: z.string().max(30).optional(),
  withdrawalLimit: z.coerce.number().min(0).optional(),
});

router.post(
  '/',
  requirePermission('accounts:create'),
  asyncHandler(async (req, res) => {
    const body = openSchema.parse(req.body);
    const account = await db.withTransaction((client) =>
      accountService.open(client, { ...req.ctx, ip: req.ip }, body)
    );
    created(res, account);
  })
);

router.get(
  '/:id',
  requirePermission('accounts:view'),
  asyncHandler(async (req, res) => {
    ok(res, await accountService.get({ societyId: req.ctx.societyId, accountId: req.params.id }));
  })
);

router.post(
  '/:id/status',
  requirePermission('accounts:update', 'accounts:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({ status: z.string().max(30), reason: z.string().max(1000).optional() })
      .parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        accountService.changeStatus(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

const moneySchema = z.object({
  amount: z.coerce.number().positive(),
  paymentMethodId: z.string().uuid().optional(),
  narration: z.string().trim().max(500).optional(),
});

router.post(
  '/:id/deposit',
  requirePermission('savings:create'),
  asyncHandler(async (req, res) => {
    const body = moneySchema.parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        savingsService.deposit(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/withdraw',
  requirePermission('savings:create'),
  asyncHandler(async (req, res) => {
    const body = moneySchema.parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        savingsService.withdraw(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/profit',
  requirePermission('savings:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .parse(req.body ?? {});
    ok(
      res,
      await db.withTransaction((client) =>
        savingsService.calculateProfit(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      ),
      201
    );
  })
);

router.post(
  '/:id/profit/:calculationId/post',
  requirePermission('savings:approve'),
  asyncHandler(async (req, res) => {
    ok(
      res,
      await db.withTransaction((client) =>
        savingsService.postProfit(client, { ...req.ctx, ip: req.ip }, req.params.id, req.params.calculationId)
      )
    );
  })
);

router.get(
  '/:id/statement',
  requirePermission('accounts:view', 'savings:view'),
  asyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    ok(res, await savingsService.statement({ societyId: req.ctx.societyId, accountId: req.params.id, limit }));
  })
);

module.exports = router;
