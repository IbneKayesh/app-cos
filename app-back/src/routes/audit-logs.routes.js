import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const auditLogsRoutes = Router();

const getAllHandler = asyncHandler(async (req, res) => {
  const reqBody = req.body ?? {};

  const page = Math.max(1, Number(reqBody.page) || 1);
  const limit = Math.min(500, Math.max(1, Number(reqBody.limit) || 50));
  const values = [];
  const conditions = [];

  if (reqBody.q) {
    values.push(`%${reqBody.q}%`);
    conditions.push(
      `(t.table_name ILIKE $${values.length} OR t.action ILIKE $${values.length})`,
    );
  }
  if (reqBody.society_id !== undefined && reqBody.society_id !== null && reqBody.society_id !== '') {
    values.push(reqBody.society_id);
    conditions.push(`t.society_id = $${values.length}`);
  }
  if (reqBody.branch_id !== undefined && reqBody.branch_id !== null && reqBody.branch_id !== '') {
    values.push(reqBody.branch_id);
    conditions.push(`t.branch_id = $${values.length}`);
  }
  if (reqBody.table_name !== undefined && reqBody.table_name !== null && reqBody.table_name !== '') {
    values.push(reqBody.table_name);
    conditions.push(`t.table_name = $${values.length}`);
  }
  if (reqBody.action !== undefined && reqBody.action !== null && reqBody.action !== '') {
    values.push(reqBody.action);
    conditions.push(`t.action = $${values.length}`);
  }
  if (reqBody.from) {
    values.push(reqBody.from);
    conditions.push(`t.changed_at >= $${values.length}::date`);
  }
  if (reqBody.to) {
    values.push(reqBody.to);
    conditions.push(`t.changed_at < ($${values.length}::date + interval '1 day')`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await query(
    `SELECT t.*, b.name_en AS branch_name, count(*) OVER() AS __total
       FROM b_audit_logs t
            LEFT JOIN a_branches b ON b.id = t.branch_id ${where}
      ORDER BY t.changed_at DESC
      LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
    [...values, limit, (page - 1) * limit],
  );
  const total = Number(result.rows[0]?.__total ?? 0);
  const rows = result.rows.map((row) => {
    const clean = { ...row };
    delete clean.__total;
    return clean;
  });

  res.json({
    data: rows,
    meta: {
      success: true,
      message: 'Data retrieved successfully',
      rows: rows.length,
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  });
});

auditLogsRoutes.post('/get-all', getAllHandler);
// Alias kept so existing frontend calls to /list keep working.
auditLogsRoutes.post('/list', getAllHandler);

auditLogsRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(
      `SELECT t.*, b.name_en AS branch_name
         FROM b_audit_logs t
         LEFT JOIN a_branches b ON b.id = t.branch_id
        WHERE t.id = $1`,
      [id],
    );
    if (!result.rows[0]) throw new ApiError(404, 'Audit entry not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);
