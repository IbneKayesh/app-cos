import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const notificationsRoutes = Router();

notificationsRoutes.post(
  '/get-all',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [params.society_id, params.branch_id];
    const conditions = [];

    if (params.user_id) {
      values.push(params.user_id);
      conditions.push(`(n.user_id = $${values.length} OR n.user_id IS NULL)`);
    }
    if (params.status) {
      values.push(params.status);
      conditions.push(`n.status = $${values.length}`);
    }
    if (params.category) {
      values.push(params.category);
      conditions.push(`n.category = $${values.length}`);
    }

    const where = conditions.length ? `AND ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT n.*, b.name_en AS branch_name
         FROM f_notifications n
         LEFT JOIN a_branches b ON b.id = n.branch_id
        WHERE n.society_id = $1
          AND (n.branch_id = $2 OR n.branch_id IS NULL)
          ${where}
        ORDER BY n.created_at DESC`,
      values,
    );

    res.json({
      data: result.rows,
      meta: {
        success: true,
        message: 'Data retrieved successfully',
        rows: result.rows.length,
      },
    });
  }),
);

notificationsRoutes.post(
  '/unread-count',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [];
    const conditions = [`n.status = 'Unread'`];
    values.push(params.society_id);
    conditions.push(`n.society_id = $${values.length}`);
    values.push(params.branch_id);
    conditions.push(`(n.branch_id = $${values.length} OR n.branch_id IS NULL)`);
    if (params.user_id) {
      values.push(params.user_id);
      conditions.push(`(n.user_id = $${values.length} OR n.user_id IS NULL)`);
    }
    const result = await query(
      `SELECT count(*)::int AS count FROM f_notifications n WHERE ${conditions.join(' AND ')}`,
      values,
    );
    res.json({
      data: { count: result.rows[0].count },
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);

notificationsRoutes.post(
  '/mark-read',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(
      `UPDATE f_notifications
          SET status = 'Read', read_at = COALESCE(read_at, now())
        WHERE id = $1
        RETURNING id`,
      [id],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Notification not found');
    res.json({
      data: { id: result.rows[0].id, status: 'Read' },
      meta: { success: true, message: 'Notification marked as read', rows: 1 },
    });
  }),
);

notificationsRoutes.post(
  '/mark-all-read',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [];
    const conditions = [`status = 'Unread'`];
    values.push(params.society_id);
    conditions.push(`society_id = $${values.length}`);
    values.push(params.branch_id);
    conditions.push(`(branch_id = $${values.length} OR branch_id IS NULL)`);
    if (params.user_id) {
      values.push(params.user_id);
      conditions.push(`(user_id = $${values.length} OR user_id IS NULL)`);
    }
    const result = await query(
      `UPDATE f_notifications
          SET status = 'Read', read_at = COALESCE(read_at, now())
        WHERE ${conditions.join(' AND ')}`,
      values,
    );
    res.json({
      data: { updated: result.rowCount },
      meta: { success: true, message: 'Notifications marked as read', rows: result.rowCount },
    });
  }),
);
