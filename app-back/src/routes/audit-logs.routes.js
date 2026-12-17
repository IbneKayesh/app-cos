import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { validateDateRange } from '../utils/dates.js';

export const auditLogsRoutes = Router();

auditLogsRoutes.post(
  '/get-all',
  asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};

    validateDateRange(reqBody.from, reqBody.to, { startLabel: 'from', endLabel: 'to' });

    const values = [reqBody.society_id, reqBody.branch_id];
    const conditions = [];

    if (reqBody.q) {
      values.push(`%${reqBody.q}%`);
      conditions.push(
        `(t.table_name ILIKE $${values.length} OR t.action ILIKE $${values.length})`,
      );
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

    const where = conditions.length ? `AND ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, b.name_en AS branch_name
         FROM g_audit_logs t
              LEFT JOIN a_branches b ON b.id = t.branch_id
        WHERE t.society_id = $1
          AND t.branch_id = $2
          ${where}
        ORDER BY t.changed_at DESC`,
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

