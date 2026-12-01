'use strict';

const express = require('express');
const { z } = require('zod');

const memberService = require('./member.service');
const { authenticate } = require('../../middleware/auth');
const { requirePermission } = require('../../middleware/requirePermission');
const asyncHandler = require('../../utils/asyncHandler');
const db = require('../../config/db');
const { ok, created, paginated } = require('../../utils/response');

const router = express.Router();
router.use(authenticate);

const listQuery = z.object({
  search: z.string().trim().max(100).optional(),
  branchId: z.string().uuid().optional(),
  status: z.string().max(30).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

router.get(
  '/',
  requirePermission('members:view'),
  asyncHandler(async (req, res) => {
    const query = listQuery.parse(req.query);
    const result = await memberService.list({
      societyId: req.ctx.societyId,
      search: query.search || null,
      branchId: query.branchId || null,
      status: query.status || null,
      page: query.page,
      pageSize: query.pageSize,
    });
    paginated(res, result.rows, { page: result.page, pageSize: result.pageSize, total: result.total });
  })
);

const memberSchema = z.object({
  nameEn: z.string().trim().min(2).max(200),
  nameBn: z.string().trim().max(200).optional(),
  fatherName: z.string().trim().max(200).optional(),
  motherName: z.string().trim().max(200).optional(),
  spouseName: z.string().trim().max(200).optional(),
  gender: z.enum(['male', 'female', 'other']),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  nidNumber: z.string().trim().min(4).max(50),
  birthCertificateNo: z.string().trim().max(50).optional(),
  phone: z.string().trim().min(6).max(20),
  email: z.string().email().optional().or(z.literal('')),
  occupation: z.string().trim().max(150).optional(),
  presentAddress: z.string().trim().max(1000).optional(),
  permanentAddress: z.string().trim().max(1000).optional(),
  photoPath: z.string().max(1000).optional(),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  shareCount: z.coerce.number().int().min(0).optional(),
  branchId: z.string().uuid().optional(),
});

router.post(
  '/',
  requirePermission('members:create'),
  asyncHandler(async (req, res) => {
    const body = memberSchema.parse(req.body);
    const member = await db.withTransaction((client) =>
      memberService.create(client, { ...req.ctx, ip: req.ip }, body)
    );
    created(res, member);
  })
);

router.get(
  '/:id',
  requirePermission('members:view'),
  asyncHandler(async (req, res) => {
    ok(res, await memberService.get({ societyId: req.ctx.societyId, memberId: req.params.id }));
  })
);

router.put(
  '/:id',
  requirePermission('members:update'),
  asyncHandler(async (req, res) => {
    const body = memberSchema.partial().parse(req.body);
    const member = await db.withTransaction((client) =>
      memberService.update(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
    );
    ok(res, member);
  })
);

router.post(
  '/:id/status',
  requirePermission('members:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({ status: z.string().max(30), reason: z.string().max(1000).optional() })
      .parse(req.body);
    ok(
      res,
      await db.withTransaction((client) =>
        memberService.changeStatus(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/nominees',
  requirePermission('members:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(200),
        nameBn: z.string().trim().max(200).optional(),
        relationship: z.string().trim().min(2).max(100),
        nidNumber: z.string().trim().max(50).optional(),
        phone: z.string().trim().max(20).optional(),
        address: z.string().trim().max(1000).optional(),
        percentage: z.coerce.number().min(0.01).max(100),
        documentPath: z.string().max(1000).optional(),
      })
      .parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        memberService.addNominee(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/documents',
  requirePermission('members:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        documentType: z.string().trim().min(2).max(50),
        documentNumber: z.string().trim().max(100).optional(),
        fileName: z.string().trim().min(1).max(255),
        filePath: z.string().trim().min(1).max(1000),
        expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        memberService.addDocument(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

router.post(
  '/:id/shares',
  requirePermission('members:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        transactionType: z.enum(['purchase', 'transfer', 'refund']),
        quantity: z.coerce.number().int().positive(),
        unitPrice: z.coerce.number().min(0),
        certificateNo: z.string().trim().min(1).max(100),
        transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
      })
      .parse(req.body);
    created(
      res,
      await db.withTransaction((client) =>
        memberService.addShare(client, { ...req.ctx, ip: req.ip }, req.params.id, body)
      )
    );
  })
);

module.exports = router;
