import { nextNumber } from './numbers.js';
import { createNotification } from './notifications.js';
import { env } from '../config/env.js';

/** Creates one pending approval request and notifies the branch queue. */
export async function createApprovalRequest(
  client,
  {
    societyId,
    branchId = null,
    entityType,
    action = 'Create',
    entityId = null,
    title,
    payload = {},
    userId = null,
  },
) {
  const targetSocietyId = societyId || env.defaultSocietyId;
  const requestNo = await nextNumber(client, {
    table: 'b_approval_requests',
    column: 'request_no',
    prefix: 'APV',
    pad: 5,
    societyId: targetSocietyId,
  });
  const actor = userId || env.systemUserId;
  const inserted = await client.query(
    `INSERT INTO b_approval_requests
       (society_id, branch_id, request_no, entity_type, action, entity_id,
        title, payload, status, requested_by, created_by, updated_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,'Pending',$9,$9,$9)
     RETURNING id, request_no, status`,
    [
      targetSocietyId,
      branchId,
      requestNo,
      entityType,
      action,
      entityId,
      title,
      JSON.stringify(payload ?? {}),
      actor,
    ],
  );
  const request = inserted.rows[0];

  await createNotification(client, {
    societyId: targetSocietyId,
    branchId,
    title: `Approval needed: ${title}`,
    message: `${entityType} ${action.toLowerCase()} request ${request.request_no} is waiting for review.`,
    category: 'Approval',
    entityType: 'Approval',
    entityId: request.id,
    createdBy: actor,
  });

  return request;
}
