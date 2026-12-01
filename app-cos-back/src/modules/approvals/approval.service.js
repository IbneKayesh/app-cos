'use strict';

const db = require('../../config/db');
const audit = require('../audit/audit.service');
const { conflict, forbidden, notFound, unprocessable, badRequest } = require('../../utils/errors');

const DECISIONS = new Set(['approved', 'rejected', 'returned']);

function amountInBand(step, amount) {
  const min = step.minimum_amount === null ? null : Number(step.minimum_amount);
  const max = step.maximum_amount === null ? null : Number(step.maximum_amount);
  if (min !== null && amount < min) return false;
  if (max !== null && amount > max) return false;
  return true;
}

async function findWorkflow(module, societyId) {
  const { rows } = await db.query(
    `SELECT id, module, workflow_name, description
       FROM approval_workflows
      WHERE society_id = $1 AND module = $2 AND is_active = true
      ORDER BY workflow_name
      LIMIT 1`,
    [societyId, module]
  );
  if (!rows.length) throw unprocessable(`No active approval workflow for module "${module}"`);
  return rows[0];
}

async function getSteps(workflowId) {
  const { rows } = await db.query(
    `SELECT step_number, role_id, minimum_amount, maximum_amount, is_required
       FROM approval_workflow_steps
      WHERE workflow_id = $1
      ORDER BY step_number`,
    [workflowId]
  );
  return rows;
}

/**
 * Steps that apply to this amount. Amount bands let one workflow cover
 * "small expense = 1 approver, large expense = 2 approvers".
 */
function applicableSteps(steps, amount) {
  const required = steps.filter((step) => step.is_required);
  const matching = required.filter((step) => amountInBand(step, amount));
  return matching.length ? matching : required;
}

async function startRequest(client, { societyId, branchId, userId, module, referenceType, referenceId, amount = 0, ip }) {
  if (!client) throw new Error('startRequest requires a transaction client');
  if (!societyId || !branchId || !userId) throw badRequest('societyId, branchId and userId are required');
  if (!referenceType || !referenceId) throw badRequest('referenceType and referenceId are required');

  const { rows: workflows } = await client.query(
    `SELECT id, workflow_name FROM approval_workflows
      WHERE society_id = $1 AND module = $2 AND is_active = true
      ORDER BY workflow_name LIMIT 1`,
    [societyId, module]
  );
  const workflow = workflows[0];
  if (!workflow) throw unprocessable(`No active approval workflow for module "${module}"`);

  const { rows: steps } = await client.query(
    `SELECT step_number, role_id, minimum_amount, maximum_amount, is_required
       FROM approval_workflow_steps WHERE workflow_id = $1 ORDER BY step_number`,
    [workflow.id]
  );

  const applicable = applicableSteps(steps, Number(amount));
  if (!applicable.length) throw unprocessable(`Workflow "${workflow.workflow_name}" has no approval steps`);

  const { rows: created } = await client.query(
    `INSERT INTO approval_requests (society_id, branch_id, workflow_id, reference_type, reference_id,
       requested_by, current_step, status, requested_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',now())
     RETURNING id, society_id, branch_id, workflow_id, reference_type, reference_id, requested_by,
               current_step, status, requested_at`,
    [societyId, branchId, workflow.id, referenceType, referenceId, userId, applicable[0].step_number]
  );

  await audit.record(client, {
    societyId,
    branchId,
    userId,
    action: 'approval.started',
    module,
    tableName: 'approval_requests',
    recordId: created[0].id,
    newValues: { status: 'pending', workflow: workflow.workflow_name, current_step: applicable[0].step_number },
    ip,
  });

  return created[0];
}

async function act(client, { societyId, requestId, userId, decision, remarks = null, ip }) {
  if (!client) throw new Error('act requires a transaction client');
  if (!DECISIONS.has(decision)) throw badRequest('decision must be approved, rejected or returned');

  const { rows: found } = await client.query(
    `SELECT * FROM approval_requests WHERE id = $1 AND society_id = $2 FOR UPDATE`,
    [requestId, societyId]
  );
  const request = found[0];
  if (!request) throw notFound('Approval request not found');
  if (request.status !== 'pending') throw conflict(`Request is already ${request.status}`);

  const { rows: steps } = await client.query(
    `SELECT step_number, role_id FROM approval_workflow_steps
      WHERE workflow_id = $1 ORDER BY step_number`,
    [request.workflow_id]
  );

  const { rows: workflows } = await client.query(
    'SELECT module FROM approval_workflows WHERE id = $1',
    [request.workflow_id]
  );
  const currentStep = steps.find((step) => step.step_number === request.current_step);
  if (!currentStep) throw unprocessable('Current approval step no longer exists');

  const { rows: userRoles } = await client.query(
    `SELECT r.id, r.name, r.is_system_role
       FROM user_roles ur JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1 AND ur.society_id = $2`,
    [userId, societyId]
  );

  // Super Admin bypasses step ownership; every other role must hold the step role.
  const isSuperAdmin = userRoles.some((role) => role.is_system_role && role.name === 'Super Admin');
  const holdsStepRole = userRoles.some((role) => role.id === currentStep.role_id);
  if (!isSuperAdmin && !holdsStepRole) {
    throw forbidden('You are not the approver for the current step');
  }

  await client.query(
    `INSERT INTO approval_request_actions (approval_request_id, step_number, user_id, decision, remarks, action_at)
     VALUES ($1,$2,$3,$4,$5,now())`,
    [request.id, request.current_step, userId, decision, remarks]
  );

  let status = request.status;
  let currentStepNumber = request.current_step;
  let completedAt = null;

  if (decision === 'approved') {
    const nextStep = steps.find((step) => step.step_number > request.current_step);
    if (nextStep) {
      currentStepNumber = nextStep.step_number;
    } else {
      status = 'approved';
      completedAt = new Date();
    }
  } else {
    status = decision === 'rejected' ? 'rejected' : 'returned';
    completedAt = new Date();
  }

  const { rows: updated } = await client.query(
    `UPDATE approval_requests
        SET current_step = $1, status = $2, completed_at = $3
      WHERE id = $4
      RETURNING id, status, current_step, completed_at, reference_type, reference_id`,
    [currentStepNumber, status, completedAt, request.id]
  );

  await audit.record(client, {
    societyId,
    branchId: request.branch_id,
    userId,
    action: `approval.${decision}`,
    module: workflows[0]?.module || request.reference_type,
    tableName: 'approval_requests',
    recordId: request.id,
    oldValues: { status: request.status, current_step: request.current_step },
    newValues: { status, current_step: currentStepNumber, remarks },
    ip,
  });

  return updated[0];
}

async function list({ societyId, status = null, limit = 50, offset = 0 }) {
  const { rows } = await db.query(
    `SELECT ar.id, ar.reference_type, ar.reference_id, ar.current_step, ar.status,
            ar.requested_at, ar.completed_at, w.module, w.workflow_name
       FROM approval_requests ar
       JOIN approval_workflows w ON w.id = ar.workflow_id
      WHERE ar.society_id = $1
        AND ($2::text IS NULL OR ar.status = $2)
      ORDER BY ar.requested_at DESC
      LIMIT $3 OFFSET $4`,
    [societyId, status, Math.min(limit, 200), offset]
  );
  return rows;
}

module.exports = { startRequest, act, list, findWorkflow, getSteps, DECISIONS };
