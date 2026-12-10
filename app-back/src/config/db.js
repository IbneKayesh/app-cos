import pg from 'pg';
import { env } from '../config/env.js';

const { Pool } = pg;

// Return DATE columns as plain "YYYY-MM-DD" strings (avoids timezone shifts).
pg.types.setTypeParser(1082, (value) => value);

export const pool = new Pool({ connectionString: env.databaseUrl });

pool.on('error', (error) => {
  console.error('Unexpected database error:', error.message);
});

export function query(text, params) {
  return pool.query(text, params);
}

/**
 * Runs `handler` inside a transaction and rolls back on any error.
 * `handler` receives a dedicated client and must use it for every query.
 */
export async function withTransaction(handler) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await handler(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function closePool() {
  await pool.end();
}
