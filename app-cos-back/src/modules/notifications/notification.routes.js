'use strict';

const express = require('express');
const { z } = require('zod');
const db = require('../../config/db');
const { ok } = require('../../utils/response');
const asyncHandler = require('../../utils/asyncHandler');
const { authenticate } = require('../../middleware/auth');
const { notFound } = require('../../utils/errors');

const router = express.Router();
router.use(authenticate);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const unreadOnly = req.query.unread === 'true';
    const { rows } = await db.query(
      `SELECT id, title, title_bn, message, message_bn, notification_type,
              reference_type, reference_id, is_read, read_at, created_at
         FROM notifications
        WHERE society_id = $1 AND user_id = $2
          AND ($3::boolean = false OR is_read = false)
        ORDER BY created_at DESC
        LIMIT $4`,
      [req.ctx.societyId, req.ctx.userId, unreadOnly, limit]
    );
    const { rows: counts } = await db.query(
      `SELECT COUNT(*) FILTER (WHERE is_read = false)::int AS unread, COUNT(*)::int AS total
         FROM notifications WHERE society_id = $1 AND user_id = $2`,
      [req.ctx.societyId, req.ctx.userId]
    );
    ok(res, rows, counts[0]);
  })
);

router.patch(
  '/:id/read',
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `UPDATE notifications SET is_read = true, read_at = now()
        WHERE id = $1 AND society_id = $2 AND user_id = $3
        RETURNING id, is_read, read_at`,
      [req.params.id, req.ctx.societyId, req.ctx.userId]
    );
    if (!rows.length) throw notFound('Notification not found');
    ok(res, rows[0]);
  })
);

router.get(
  '/sms',
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT s.*, m.member_no, m.name_en AS member_name
         FROM sms_logs s
         LEFT JOIN members m ON m.id = s.member_id
        WHERE s.society_id = $1
        ORDER BY s.sent_at DESC NULLS LAST
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

router.get(
  '/email',
  asyncHandler(async (req, res) => {
    const { rows } = await db.query(
      `SELECT * FROM email_logs
        WHERE society_id = $1
        ORDER BY sent_at DESC NULLS LAST
        LIMIT 100`,
      [req.ctx.societyId]
    );
    ok(res, rows);
  })
);

module.exports = router;
