import { Router } from 'express';
import { query } from '../config/db.js';
import { ApiError, asyncHandler } from '../utils/http.js';

/**
 * Plain login against c_members (member_no + login_password).
 * No tokens, no rate limiting, as requested.
 */
export const loginHandler = asyncHandler(async (req, res) => {
  const { member_no, login_password } = req.body ?? {};

    if (!member_no || !login_password) {
    throw new ApiError(400, 'Member number and password are required');
  }

  const result = await query(
    `SELECT m.id, m.member_no, m.member_group, m.member_role, m.name_en,
            m.name_bn, m.photo_path, m.phone, m.email, m.society_id,
            m.branch_id, m.status, m.login_password,
            b.name_en AS branch_name, s.name_en AS society_name,
            s.currency_code
       FROM c_members m
       JOIN a_societies s ON s.id = m.society_id
  LEFT JOIN a_branches b ON b.id = m.branch_id
      WHERE lower(m.member_no) = lower($1)`,
    [String(member_no).trim()],
  );

  const member = result.rows[0];
  if (!member || member.login_password !== login_password) {
    throw new ApiError(401, 'Invalid member number or password');
  }

    if (member.status !== 'Active') {
    throw new ApiError(403, `This member is ${member.status.toLowerCase()}`);
  }

  await query(
    `INSERT INTO c_member_login
       (society_id, branch_id, user_id, status, created_by, updated_by)
     VALUES ($1, $2, $3, 'Login', $3, $3)`,
    [member.society_id, member.branch_id, member.id],
  );

  delete member.login_password;

  res.json({
    data: member,
    meta: { success: true, message: 'Login successful', rows: 1 },
  });
});

export const authRoutes = Router();

authRoutes.post('/login', loginHandler);
