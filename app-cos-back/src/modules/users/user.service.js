'use strict';

const bcrypt = require('bcrypt');
const db = require('../../config/db');
const audit = require('../audit/audit.service');
const { conflict, notFound } = require('../../utils/errors');

async function list(societyId) {
  const { rows } = await db.query(
    `SELECT u.id, u.name, u.email, u.phone, u.preferred_language, u.is_active, u.last_login_at,
            su.is_owner, su.status AS membership_status, su.joined_at,
            COALESCE(
              (SELECT json_agg(json_build_object('id', r.id, 'name', r.name, 'branchId', ur.branch_id))
                 FROM user_roles ur JOIN roles r ON r.id = ur.role_id
                WHERE ur.user_id = u.id AND ur.society_id = $1),
              '[]'::json
            ) AS roles,
            (SELECT b.name_en FROM user_branch_assignments uba
               JOIN branches b ON b.id = uba.branch_id
              WHERE uba.user_id = u.id AND uba.society_id = $1 AND uba.is_primary = true
              LIMIT 1) AS primary_branch
       FROM users u
       JOIN society_users su ON su.user_id = u.id
      WHERE su.society_id = $1
      ORDER BY u.created_at DESC`,
    [societyId]
  );
  return rows;
}

async function listRoles(societyId) {
  const { rows } = await db.query(
    `SELECT id, name, name_bn, description, is_system_role
       FROM roles
      WHERE society_id IS NULL OR society_id = $1
      ORDER BY name`,
    [societyId]
  );
  return rows;
}

async function create(client, ctx, input) {
  const existing = await client.query('SELECT id FROM users WHERE email = $1', [input.email.toLowerCase()]);
  if (existing.rows.length) {
    throw conflict('A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const now = new Date().toISOString();

  const { rows: userRows } = await client.query(
    `INSERT INTO users (name, email, phone, password_hash, profile_photo, preferred_language,
       is_active, last_login_at, password_changed_at)
     VALUES ($1,$2,$3,$4,'',$5,true,$6,$6)
     RETURNING id, name, email, phone, preferred_language, is_active, created_at`,
    [input.name, input.email.toLowerCase(), input.phone || '', passwordHash, input.preferredLanguage || 'en', now]
  );
  const user = userRows[0];

  await client.query(
    `INSERT INTO society_users (society_id, user_id, is_owner, status, joined_at)
     VALUES ($1,$2,false,'active',now())`,
    [ctx.societyId, user.id]
  );

  const branchId = input.branchId || ctx.branchId;
  if (branchId) {
    await client.query(
      `INSERT INTO user_branch_assignments (society_id, branch_id, user_id, is_primary, assigned_at)
       VALUES ($1,$2,$3,true,now())`,
      [ctx.societyId, branchId, user.id]
    );
  }

  if (input.roleId) {
    await client.query(
      `INSERT INTO user_roles (society_id, branch_id, user_id, role_id, assigned_by, assigned_at)
       VALUES ($1,$2,$3,$4,$5,now())`,
      [ctx.societyId, branchId || null, user.id, input.roleId, ctx.userId]
    );
  }

  await audit.record(client, {
    societyId: ctx.societyId,
    branchId: branchId || ctx.branchId,
    userId: ctx.userId,
    action: 'user.created',
    module: 'users',
    tableName: 'users',
    recordId: user.id,
    newValues: { email: user.email, name: user.name, roleId: input.roleId },
    ip: ctx.ip,
  });

  return user;
}

async function toggleActive(client, ctx, userId, isActive) {
  const { rows } = await client.query(
    `SELECT u.id, u.is_active FROM users u
       JOIN society_users su ON su.user_id = u.id
      WHERE u.id = $1 AND su.society_id = $2`,
    [userId, ctx.societyId]
  );
  if (!rows.length) throw notFound('User not found in this society');

  const { rows: updated } = await client.query(
    `UPDATE users SET is_active = $1, updated_at = now() WHERE id = $2
     RETURNING id, name, email, is_active`,
    [Boolean(isActive), userId]
  );
  return updated[0];
}

module.exports = { list, listRoles, create, toggleActive };
