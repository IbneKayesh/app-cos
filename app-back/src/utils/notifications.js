import { query } from '../config/db.js';
import { env } from '../config/env.js';

/**
 * Inserts one centralized notification. Pass a transaction client when the
 * caller is already inside a transaction, otherwise the pool query is used.
 */
export async function createNotification(
  client,
  {
    societyId,
    branchId = null,
    userId = null,
    title,
    message,
    category = 'General',
    entityType = null,
    entityId = null,
    createdBy = null,
  },
) {
  if (!societyId || !title || !message) return null;
  const runner = client?.query ? client : { query };
  const result = await runner.query(
    `INSERT INTO f_notifications
       (society_id, branch_id, user_id, title, message, category,
        entity_type, entity_id, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     RETURNING id`,
    [
      societyId,
      branchId,
      userId,
      title,
      message,
      category,
      entityType,
      entityId,
      createdBy || env.systemUserId,
    ],
  );
  return result.rows[0]?.id ?? null;
}
