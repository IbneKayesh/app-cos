'use strict';

const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const config = require('../../config');
const db = require('../../config/db');
const { unauthorized, forbidden, badRequest } = require('../../utils/errors');
const audit = require('../audit/audit.service');
const { durationToMs } = require('../../utils/duration');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const REFRESH_TTL_MS = durationToMs(config.jwt.refreshTtl);

function signAccessToken({ userId, societyId, branchId }) {
  return jwt.sign(
    { sub: userId, sid: societyId, bid: branchId, typ: 'access' },
    config.jwt.secret,
    { expiresIn: config.jwt.accessTtl }
  );
}

async function findUserByEmail(email) {
  const { rows } = await db.query(
    `SELECT id, name, email, phone, password_hash, preferred_language, is_active, profile_photo
       FROM users WHERE lower(email) = lower($1)`,
    [email]
  );
  return rows[0] || null;
}

async function getMemberships(userId) {
  const { rows } = await db.query(
    `SELECT su.society_id, su.is_owner, s.name_en AS society_name, s.society_code, s.currency_code
       FROM society_users su
       JOIN societies s ON s.id = su.society_id
      WHERE su.user_id = $1 AND su.status = 'active'
      ORDER BY su.is_owner DESC, s.name_en`,
    [userId]
  );
  return rows;
}

/**
 * Everything a request needs to be tenant-safe: the user, the society/branch
 * they act in, their roles and the resolved permission keys.
 * Returns null when the account is disabled or no longer a society member.
 */
async function buildContext(userId, societyId, requestedBranchId = null) {
  const { rows: users } = await db.query(
    `SELECT id, name, email, phone, preferred_language, is_active, profile_photo
       FROM users WHERE id = $1`,
    [userId]
  );
  const user = users[0];
  if (!user || !user.is_active) return null;

  const { rows: memberships } = await db.query(
    `SELECT su.society_id, su.is_owner, s.name_en AS society_name, s.society_code, s.currency_code
       FROM society_users su
       JOIN societies s ON s.id = su.society_id
      WHERE su.user_id = $1 AND su.society_id = $2 AND su.status = 'active'`,
    [userId, societyId]
  );
  if (!memberships.length) return null;

  const { rows: assignments } = await db.query(
    `SELECT branch_id, is_primary FROM user_branch_assignments
      WHERE user_id = $1 AND society_id = $2
      ORDER BY is_primary DESC`,
    [userId, societyId]
  );
  const branchId =
    requestedBranchId || assignments.find((a) => a.is_primary)?.branch_id || assignments[0]?.branch_id || null;

  const { rows: roles } = await db.query(
    `SELECT r.id, r.name, r.name_bn
       FROM user_roles ur JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = $1 AND ur.society_id = $2`,
    [userId, societyId]
  );

  const { rows: permissions } = await db.query(
    `SELECT DISTINCT p.permission_key
       FROM user_roles ur
       JOIN role_permissions rp ON rp.role_id = ur.role_id AND rp.granted = true
       JOIN permissions p ON p.id = rp.permission_id
      WHERE ur.user_id = $1 AND ur.society_id = $2
        AND (ur.branch_id IS NULL OR $3::uuid IS NULL OR ur.branch_id = $3::uuid)`,
    [userId, societyId, branchId]
  );

  return {
    userId,
    societyId,
    branchId,
    user,
    isOwner: memberships[0].is_owner,
    society: memberships[0],
    roles,
    roleIds: roles.map((r) => r.id),
    permissions: new Set(permissions.map((p) => p.permission_key)),
    permissionList: permissions.map((p) => p.permission_key).sort(),
  };
}

async function login({ email, password, societyId }, meta = {}) {
  const user = await findUserByEmail(email);
  // Same error for unknown user and wrong password: do not reveal which.
  if (!user || !user.is_active) throw unauthorized('Invalid email or password');

  const passwordOk = await bcrypt.compare(password, user.password_hash);
  if (!passwordOk) throw unauthorized('Invalid email or password');

  const memberships = await getMemberships(user.id);
  if (!memberships.length) throw forbidden('This account is not attached to any active society');

  const membership = societyId
    ? memberships.find((m) => m.society_id === societyId)
    : memberships[0];
  if (!membership) throw forbidden('No access to the requested society');

  const ctx = await buildContext(user.id, membership.society_id);
  if (!ctx) throw forbidden('No access to the requested society');

  const accessToken = signAccessToken({
    userId: user.id,
    societyId: ctx.societyId,
    branchId: ctx.branchId,
  });

  const refreshToken = crypto.randomBytes(48).toString('hex');
  await db.query(
    `INSERT INTO user_sessions (user_id, refresh_token_hash, ip_address, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [user.id, sha256(refreshToken), meta.ip || null, meta.userAgent || null, new Date(Date.now() + REFRESH_TTL_MS)]
  );

  await db.query('UPDATE users SET last_login_at = now() WHERE id = $1', [user.id]);

  return {
    accessToken,
    refreshToken,
    tokenType: 'Bearer',
    expiresIn: config.jwt.accessTtl,
    user: ctx.user,
    society: { id: ctx.societyId, name: ctx.society.society_name, code: ctx.society.society_code },
    branchId: ctx.branchId,
    roles: ctx.roles,
    permissions: ctx.permissionList,
  };
}

async function refresh(refreshToken, meta = {}) {
  const { rows } = await db.query(
    `SELECT id, user_id, expires_at, revoked_at
       FROM user_sessions WHERE refresh_token_hash = $1`,
    [sha256(refreshToken)]
  );
  const session = rows[0];
  if (!session || session.revoked_at || new Date(session.expires_at) <= new Date()) {
    throw unauthorized('Session expired, please sign in again');
  }

  // Rotate: the presented token dies with this request.
  await db.query('UPDATE user_sessions SET revoked_at = now() WHERE id = $1', [session.id]);

  const memberships = await getMemberships(session.user_id);
  if (!memberships.length) throw forbidden('This account is not attached to any active society');

  const ctx = await buildContext(session.user_id, memberships[0].society_id);
  if (!ctx) throw forbidden('Account is not active');

  const nextRefreshToken = crypto.randomBytes(48).toString('hex');
  await db.query(
    `INSERT INTO user_sessions (user_id, refresh_token_hash, ip_address, user_agent, expires_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [
      session.user_id,
      sha256(nextRefreshToken),
      meta.ip || null,
      meta.userAgent || null,
      new Date(Date.now() + REFRESH_TTL_MS),
    ]
  );

  return {
    accessToken: signAccessToken({ userId: ctx.userId, societyId: ctx.societyId, branchId: ctx.branchId }),
    refreshToken: nextRefreshToken,
    tokenType: 'Bearer',
    expiresIn: config.jwt.accessTtl,
  };
}

async function logout(refreshToken) {
  if (!refreshToken) return { revoked: false };
  const { rowCount } = await db.query(
    `UPDATE user_sessions SET revoked_at = now()
      WHERE refresh_token_hash = $1 AND revoked_at IS NULL`,
    [sha256(refreshToken)]
  );
  return { revoked: rowCount > 0 };
}

/**
 * Changes the signed-in user's password and revokes every refresh token, so a
 * stolen session cannot outlive the password it was opened with.
 */
async function changePassword(userId, { currentPassword, newPassword }, meta = {}) {
  const { rows } = await db.query(
    'SELECT id, password_hash, is_active FROM users WHERE id = $1',
    [userId]
  );
  const user = rows[0];
  if (!user || !user.is_active) throw forbidden('User is not active');

  const passwordOk = await bcrypt.compare(currentPassword, user.password_hash);
  if (!passwordOk) throw unauthorized('Current password is incorrect');
  if (currentPassword === newPassword) throw badRequest('New password must differ from the current one');

  await db.withTransaction(async (client) => {
    const hash = await bcrypt.hash(newPassword, 12);
    await client.query(
      'UPDATE users SET password_hash = $1, password_changed_at = now() WHERE id = $2',
      [hash, userId]
    );
    await client.query(
      'UPDATE user_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL',
      [userId]
    );
    await audit.record(client, {
      societyId: meta.societyId,
      userId,
      action: 'user.password_changed',
      module: 'auth',
      tableName: 'users',
      recordId: userId,
      newValues: { password_changed_at: new Date().toISOString() },
      ip: meta.ip,
    });
  });

  return { changed: true, sessionsRevoked: true };
}

function me(ctx) {
  return {
    user: ctx.user,
    society: { id: ctx.societyId, name: ctx.society.society_name, code: ctx.society.society_code },
    branchId: ctx.branchId,
    isOwner: ctx.isOwner,
    roles: ctx.roles,
    permissions: ctx.permissionList,
  };
}

module.exports = { login, refresh, logout, me, changePassword, buildContext, signAccessToken };
