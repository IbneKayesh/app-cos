import { query } from '../config/db.js';
import { ApiError } from './http.js';
import { canAccess, normalizeRole } from './permissions.js';

/**
 * Loads the active user from user_id in the request body.
 * Attaches req.actor and blocks routes not allowed for the user role.
 */
export async function permissionGuard(req, res, next) {
  try {
    const body = req.body ?? {};
    const userId = body.user_id || body.created_by || body.reviewed_by;
    if (!userId) throw new ApiError(401, 'user_id is required');

    const result = await query(
      `SELECT id, member_no, name_en, member_role, member_group,
              society_id, branch_id, status
         FROM b_members
        WHERE id = $1`,
      [userId],
    );
    const actor = result.rows[0];
    if (!actor) throw new ApiError(401, 'User not found');
    if (actor.status !== 'Active') {
      throw new ApiError(403, `This user is ${String(actor.status).toLowerCase()}`);
    }

    const role = normalizeRole(actor.member_role);
    if (!canAccess(role, req.path, body)) {
      throw new ApiError(403, 'You do not have permission for this action');
    }

    req.actor = { ...actor, role };
    next();
  } catch (error) {
    next(error);
  }
}
