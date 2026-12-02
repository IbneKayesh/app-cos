'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const { ok, created } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.post(
  '/categories',
  requirePermission('members:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        nameEn: z.string().trim().min(2).max(150),
        nameBn: z.string().trim().max(150).optional(),
        description: z.string().trim().max(500).optional(),
      })
      .parse(req.body);
    const { rows } = await db.query(
      `INSERT INTO document_categories (society_id, name_en, name_bn, description, is_active)
       VALUES ($1,$2,$3,$4,true) RETURNING *`,
      [req.ctx.societyId, body.nameEn, body.nameBn || body.nameEn, body.description || '']
    );
    created(res, rows[0]);
  })
);

router.get(
  '/categories',
  requirePermission('members:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      'SELECT * FROM document_categories WHERE society_id = $1 ORDER BY name_en',
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.get(
  '/',
  requirePermission('members:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT d.*, u.name AS uploaded_by_name
         FROM documents d
         LEFT JOIN users u ON u.id = d.uploaded_by
        WHERE d.society_id = $1
        ORDER BY d.uploaded_at DESC
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.post(
  '/',
  requirePermission('members:create'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        documentCategory: z.enum(['member', 'loan', 'employee', 'accounting']),
        referenceType: z.string().trim().min(2).max(50),
        referenceId: z.string().uuid(),
        documentTitle: z.string().trim().min(2).max(200),
        fileName: z.string().trim().min(1).max(255),
        mimeType: z.string().trim().max(100).optional(),
        fileSize: z.coerce.number().int().min(0).optional(),
      })
      .parse(req.body);

    const { rows } = await db.query(
      `INSERT INTO documents (society_id, branch_id, document_category, reference_type, reference_id,
         document_title, document_title_bn, file_name, file_path, mime_type, file_size, uploaded_by, uploaded_at)
       VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8,$9,$10,$11,now()) RETURNING *`,
      [
        req.ctx.societyId,
        req.ctx.branchId,
        body.documentCategory,
        body.referenceType,
        body.referenceId,
        body.documentTitle,
        body.fileName,
        `/private/documents/${req.ctx.societyId}/${body.fileName}`,
        body.mimeType || 'application/octet-stream',
        body.fileSize || 0,
        req.ctx.userId,
      ]
    );
    created(res, rows[0]);
  })
);

module.exports = router;
