import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const notificationsRoutes = Router();

const getAllHandler = asyncHandler(async (req, res) => {
  const params = req.body ?? {};
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(200, Math.max(1, Number(params.limit) || 50));
  const values = [];
  const conditions = [];

  if (params.society_id) {
    values.push(params.society_id);
    conditions.push(`n.society_id = $${values.length}`);
  }
  if (params.branch_id) {
    values.push(params.branch_id);
    conditions.push(`(n.branch_id = $${values.length} OR n.branch_id IS NULL)`);
  }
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

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT n.*, b.name_en AS branch_name,
            count(*) OVER() AS __total
       FROM b_notifications n
       LEFT JOIN a_branches b ON b.id = n.branch_id
       ${where}
      ORDER BY n.created_at DESC
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, (page - 1) * limit],
  );
  const total = Number(result.rows[0]?.__total ?? 0);
  const data = result.rows.map((row) => {
    const clean = { ...row };
    delete clean.__total;
    return clean;
  });

  res.json({
    data,
    meta: {
      success: true,
      message: 'Data retrieved successfully',
      rows: data.length,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

notificationsRoutes.post('/get-all', getAllHandler);
notificationsRoutes.post('/list', getAllHandler);

notificationsRoutes.post(
  '/unread-count',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const values = [];
    const conditions = [`n.status = 'Unread'`];
    if (params.society_id) {
      values.push(params.society_id);
      conditions.push(`n.society_id = $${values.length}`);
    }
    if (params.branch_id) {
      values.push(params.branch_id);
      conditions.push(`(n.branch_id = $${values.length} OR n.branch_id IS NULL)`);
    }
    if (params.user_id) {
      values.push(params.user_id);
      conditions.push(`(n.user_id = $${values.length} OR n.user_id IS NULL)`);
    }
    const result = await query(
      `SELECT count(*)::int AS count FROM b_notifications n WHERE ${conditions.join(' AND ')}`,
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
      `UPDATE b_notifications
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
    if (params.society_id) {
      values.push(params.society_id);
      conditions.push(`society_id = $${values.length}`);
    }
    if (params.branch_id) {
      values.push(params.branch_id);
      conditions.push(`(branch_id = $${values.length} OR branch_id IS NULL)`);
    }
    if (params.user_id) {
      values.push(params.user_id);
      conditions.push(`(user_id = $${values.length} OR user_id IS NULL)`);
    }
    const result = await query(
      `UPDATE b_notifications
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
