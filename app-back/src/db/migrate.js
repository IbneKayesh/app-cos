import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, closePool } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// repo root -> "docs and files/pg-tables"
const SQL_DIR = path.resolve(__dirname, '../../../docs and files/pg-tables');
const CONSTRAINTS_FILE = '99_constraints';

// Numbering is calculated at run time from the existing rows (numbers.js), so
// the old sequence files are not part of the schema anymore.

const fresh = process.argv.includes('--fresh');

async function migrate() {
  if (!fs.existsSync(SQL_DIR)) {
    throw new Error(`SQL folder not found: ${SQL_DIR}`);
  }

  const client = await pool.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename    TEXT PRIMARY KEY,
        applied_at  TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    if (fresh) {
      await client.query(`
        DROP TABLE IF EXISTS
          a_societies,
          a_branches,
          b_financial_years,
          b_accounting_periods,
          b_chart_of_accounts,
          b_branches_coa,
          b_products,
          b_expense_categories,
          b_members,
          b_member_login,
          c_expense_cat_branch,
          c_savings_accounts,
          c_dps_accounts,
          c_fdr_accounts,
          c_loan_accounts,
          c_parties,
          d_journal_entries,
          d_journal_lines,
          e_dps_schedules,
          e_loan_schedules,
          e_loan_penalties,
          f_approval_requests,
          f_notifications,
          g_audit_logs,
          h_member_groups,
          h_member_group_members,
          h_member_group_deposits,
          h_member_group_payouts
        CASCADE
      `);

      await client.query('DELETE FROM schema_migrations');
      console.log('Dropped existing tables (--fresh)');
    }

    const applied = new Set(
      (await client.query('SELECT filename FROM schema_migrations')).rows.map(
        (row) => row.filename,
      ),
    );

    // Table files first, in numeric name order. The constraints file must run
    // after every table exists because it adds all foreign keys and indexes.
    const files = fs
      .readdirSync(SQL_DIR)
      .filter((file) => file.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    // Audit triggers need every table to exist, so run the audit file last.
    const auditIndex = files.indexOf('7.1_audit_logs.sql');
    if (auditIndex !== -1) {
      files.push(files.splice(auditIndex, 1)[0]);
    }

    files.push(CONSTRAINTS_FILE);

    let ran = 0;

    for (const file of files) {
      if (applied.has(file)) continue;

      const filePath = path.join(SQL_DIR, file);
      if (!fs.existsSync(filePath)) {
        throw new Error(`SQL file not found: ${filePath}`);
      }

      // Each file manages its own BEGIN/COMMIT block.
      await client.query(fs.readFileSync(filePath, 'utf8'));
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
      console.log(`applied ${file}`);
      ran += 1;
    }

    console.log(ran === 0 ? 'Database is already up to date' : `Applied ${ran} migration(s)`);
  } finally {
    client.release();
  }
}

migrate()
  .then(closePool)
  .catch(async (error) => {
    console.error('Migration failed:', error.message);
    await closePool();
    process.exit(1);
  });
