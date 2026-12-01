'use strict';

const { Pool } = require('pg');
const config = require('./index');
const logger = require('./logger');

const pool = new Pool({
  connectionString: config.db.connectionString,
  max: config.db.max,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

// A pooled client that errors while idle must not crash the process.
pool.on('error', (err) => {
  logger.error({ err }, 'Unexpected error on idle PostgreSQL client');
});

async function query(text, params) {
  return pool.query(text, params);
}

/**
 * Every money path must be atomic: this guarantees COMMIT on success and
 * ROLLBACK on any throw, and always releases the client.
 */
async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      logger.error({ err: rollbackErr }, 'Rollback failed');
    }
    throw err;
  } finally {
    client.release();
  }
}

async function healthCheck() {
  const { rows } = await pool.query(
    `SELECT current_database() AS database, current_user AS "user", now() AS now`
  );
  return rows[0];
}

async function close() {
  await pool.end();
}

module.exports = { pool, query, withTransaction, healthCheck, close };
