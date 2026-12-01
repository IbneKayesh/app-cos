'use strict';

const db = require('../../config/db');

/**
 * Audit writes are part of the caller's transaction: pass the same client used
 * for the data change so both commit or roll back together.
 */
async function record(executor, entry) {
  const runner = executor || db;
  await runner.query(
    `INSERT INTO audit_logs (society_id, branch_id, user_id, action, module, table_name, record_id,
       old_values, new_values, ip_address)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
    [
      entry.societyId || null,
      entry.branchId || null,
      entry.userId || null,
      entry.action,
      entry.module || null,
      entry.tableName || null,
      entry.recordId || null,
      // old_values/new_values/ip_address are NOT NULL in the schema; JSON null
      // keeps "no previous value" distinguishable from an empty object.
      entry.oldValues === undefined ? 'null' : JSON.stringify(entry.oldValues),
      entry.newValues === undefined ? 'null' : JSON.stringify(entry.newValues),
      entry.ip || '0.0.0.0',
    ]
  );
}

async function list({ societyId, module, tableName, limit = 50, offset = 0 }) {
  const { rows } = await db.query(
    `SELECT id, user_id, action, module, table_name, record_id, old_values, new_values, created_at
       FROM audit_logs
      WHERE society_id = $1
        AND ($2::text IS NULL OR module = $2)
        AND ($3::text IS NULL OR table_name = $3)
      ORDER BY created_at DESC
      LIMIT $4 OFFSET $5`,
    [societyId, module || null, tableName || null, Math.min(limit, 200), offset]
  );
  return rows;
}

module.exports = { record, list };
