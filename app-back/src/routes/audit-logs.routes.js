import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const auditLogsRouter = Router();

const FROM = `b_audit_logs t
              LEFT JOIN a_branches b ON b.id = t.branch_id`;
const SELECT = 't.*, b.name_en AS branch_name';
const FILTERS = ['society_id', 'branch_id', 'table_name', 'action'];

function serialize(row) {
  const { __total, ...clean } = row; // eslint-disable-line no-unused-vars
  return clean;
}

auditLogsRouter.post(
  '/list',
  asyncHandler(async (req, res) => {
    const params = req.body ?? {};
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(500, Math.max(1, Number(params.limit) || 50));
    const values = [];
    const conditions = [];

    if (params.q) {
      values.push(`%${params.q}%`);
      conditions.push(
        `(t.table_name ILIKE $${values.length} OR t.action ILIKE $${values.length})`,
      );
    }
    for (const column of FILTERS) {
      const value = params[column];
      if (value !== undefined && value !== null && value !== '') {
        values.push(value);
        conditions.push(`t.${column} = $${values.length}`);
      }
    }
    if (params.from) {
      values.push(params.from);
      conditions.push(`t.changed_at >= $${values.length}::date`);
    }
    if (params.to) {
      values.push(params.to);
      conditions.push(`t.changed_at < ($${values.length}::date + interval '1 day')`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT ${SELECT}, count(*) OVER() AS __total
         FROM ${FROM} ${where}
        ORDER BY t.changed_at DESC
        LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
      [...values, limit, (page - 1) * limit],
    );
    const total = Number(result.rows[0]?.__total ?? 0);

    res.json({
      data: result.rows.map(serialize),
      meta: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    });
  }),
);

auditLogsRouter.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`SELECT ${SELECT} FROM ${FROM} WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Audit entry not found');
    res.json({ data: serialize(result.rows[0]) });
  }),
);
