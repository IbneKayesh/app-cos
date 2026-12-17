import { Router } from 'express';
import { query } from '../config/db.js';
import { asyncHandler } from '../utils/http.js';

export const memberLoginRoutes = Router();

memberLoginRoutes.post(
  '/get-all',
  asyncHandler(async (req, res) => {
    const body = req.body ?? {};
    const values = [];
    const conditions = [];
    if (body.society_id) {
      values.push(body.society_id);
      conditions.push(`l.society_id = $${values.length}`);
    }
    if (body.branch_id) {
      values.push(body.branch_id);
      conditions.push(`l.branch_id = $${values.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const result = await query(
      `SELECT l.*, m.member_no, m.name_en AS member_name, m.member_role,
              b.name_en AS branch_name, s.name_en AS society_name
         FROM b_member_login l
         LEFT JOIN b_members m ON m.id = l.user_id
         LEFT JOIN a_branches b ON b.id = l.branch_id
         LEFT JOIN a_societies s ON s.id = l.society_id
         ${where}
        ORDER BY l.created_at DESC`,
      values,
    );
    res.json({
      data: result.rows,
      meta: { success: true, message: 'Data retrieved successfully', rows: result.rows.length },
    });
  }),
);
