'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const { ok } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { requirePermission } = require('../../middleware/requirePermission');
const { authenticate } = require('../../middleware/auth');
const { conflict, notFound } = require('../../utils/errors');

const router = express.Router();
router.use(authenticate);

router.get(
  '/',
  requirePermission('settings:view'),
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT s.*, b.branch_code, fy.year_name
         FROM number_sequences s
         LEFT JOIN branches b ON b.id = s.branch_id
         LEFT JOIN financial_years fy ON fy.id = s.financial_year_id
        WHERE s.society_id = $1
        ORDER BY s.document_type, s.branch_id NULLS FIRST`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.patch(
  '/:id',
  requirePermission('settings:update'),
  asyncHandler(async (req, res) => {
    const body = z
      .object({
        prefix: z.string().trim().min(1).max(30).optional(),
        currentNumber: z.coerce.number().int().min(0).optional(),
        paddingLength: z.coerce.number().int().min(2).max(12).optional(),
      })
      .parse(req.body);

    const { rows: existing } = await db.query(
      'SELECT * FROM number_sequences WHERE id = $1 AND society_id = $2 FOR UPDATE',
      [req.params.id, req.ctx.societyId]
    );
    const sequence = existing[0];
    if (!sequence) throw notFound('Number sequence not found');

    if (body.currentNumber !== undefined && body.currentNumber < Number(sequence.current_number)) {
      throw conflict('A sequence cannot move backwards; that would duplicate numbers');
    }

    const { rows } = await db.query(
      `UPDATE number_sequences
          SET prefix = $1, current_number = $2, padding_length = $3, updated_at = now()
        WHERE id = $4 RETURNING *`,
      [
        body.prefix ?? sequence.prefix,
        body.currentNumber ?? sequence.current_number,
        body.paddingLength ?? sequence.padding_length,
        req.params.id,
      ]
    );
    ok(res, rows[0]);
  })
);

module.exports = router;
