import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

export const memberLoginRoutes = Router();

const SELECT_LOGIN = `
  SELECT t.*, m.member_no, m.name_en AS member_name, m.member_group,
         m.member_role, b.name_en AS branch_name, s.name_en AS society_name
    FROM c_member_login t
    LEFT JOIN c_members m ON m.id = t.user_id
    LEFT JOIN a_branches b ON b.id = t.branch_id
    LEFT JOIN a_societies s ON s.id = t.society_id`;

const getAllHandler = asyncHandler(async (req, res) => {
    const reqBody = req.body ?? {};

    const page = Math.max(1, Number(reqBody.page) || 1);
    const limit = Math.min(500, Math.max(1, Number(reqBody.limit) || 50));
    const values = [];
    const conditions = [];

    if (reqBody.q) {
      values.push(`%${reqBody.q}%`);
      conditions.push(
        `(m.member_no ILIKE $${values.length} OR m.name_en ILIKE $${values.length})`,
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
    if (reqBody.status !== undefined && reqBody.status !== null && reqBody.status !== '') {
      values.push(reqBody.status);
      conditions.push(`t.status = $${values.length}`);
    }
    if (reqBody.from) {
      values.push(reqBody.from);
      conditions.push(`t.created_at >= $${values.length}::date`);
    }
    if (reqBody.to) {
      values.push(reqBody.to);
      conditions.push(`t.created_at < ($${values.length}::date + interval '1 day')`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT t.*, m.member_no, m.name_en AS member_name, m.member_group,
              m.member_role, b.name_en AS branch_name, s.name_en AS society_name,
              count(*) OVER() AS __total
         FROM c_member_login t
         LEFT JOIN c_members m ON m.id = t.user_id
         LEFT JOIN a_branches b ON b.id = t.branch_id
         LEFT JOIN a_societies s ON s.id = t.society_id
         ${where}
        ORDER BY t.created_at DESC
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

memberLoginRoutes.post('/get-all', getAllHandler);
memberLoginRoutes.post('/list', getAllHandler);

memberLoginRoutes.post(
  '/get',
  asyncHandler(async (req, res) => {
    const { id } = req.body ?? {};
    if (!id) throw new ApiError(400, 'id is required');
    const result = await query(`${SELECT_LOGIN} WHERE t.id = $1`, [id]);
    if (!result.rows[0]) throw new ApiError(404, 'Login session not found');
    res.json({
      data: result.rows[0],
      meta: { success: true, message: 'Data retrieved successfully', rows: 1 },
    });
  }),
);
