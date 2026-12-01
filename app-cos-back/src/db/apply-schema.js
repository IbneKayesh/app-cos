'use strict';

/**
 * Builds the database from app-cos/db-tables.
 *
 * Order: 00_extensions.sql -> every table file (spec order) -> 99_constraints.sql
 * Per-table files contain no foreign keys, so their internal order does not
 * matter; all FKs land in 99_constraints.sql after every table exists.
 */

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const config = require('../config');
const logger = require('../config/logger');

const SCHEMA_DIR = path.resolve(__dirname, '..', '..', '..', 'db-tables');

function sortKey(file) {
  if (file.startsWith('00')) return [0, 0, 0, file];
  if (file.startsWith('99')) return [2, 0, 0, file];
  const match = file.match(/^(\d+)\.(\d+)_/);
  if (match) return [1, Number(match[1]), Number(match[2]), file];
  return [1, 999, 999, file];
}

function listSchemaFiles() {
  if (!fs.existsSync(SCHEMA_DIR)) {
    throw new Error(`Schema directory not found: ${SCHEMA_DIR}`);
  }
  return fs
    .readdirSync(SCHEMA_DIR)
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => {
      const [ak, a1, a2, an] = sortKey(a);
      const [bk, b1, b2, bn] = sortKey(b);
      return ak - bk || a1 - b1 || a2 - b2 || an.localeCompare(bn);
    });
}

async function applySchema() {
  const files = listSchemaFiles();
  logger.info({ count: files.length, dir: SCHEMA_DIR }, 'Applying schema files');

  const client = new Client({ connectionString: config.db.connectionString });
  await client.connect();
  try {
    for (const file of files) {
      const sql = fs.readFileSync(path.join(SCHEMA_DIR, file), 'utf8');
      try {
        await client.query(sql);
      } catch (err) {
        logger.error({ err, file }, `Failed applying ${file}`);
        throw err;
      }
    }
    const { rows } = await client.query(
      `SELECT count(*)::int AS tables
         FROM information_schema.tables
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
    );
    logger.info({ tables: rows[0].tables, files: files.length }, 'Schema applied');
  } finally {
    await client.end();
  }
}

applySchema().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
