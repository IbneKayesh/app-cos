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
const SKIP_FILES = new Set([
  '4.2_number_sequences.sql',
  '4.3_drop_number_sequences.sql',
]);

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
          b_notifications, b_approval_requests,
          c_member_login, a_user_login,
          b_audit_logs,
          c_member_group_payouts, c_member_group_deposits,
          c_member_group_members, c_member_groups,
          c_loan_penalties, c_loan_schedules, c_loan_accounts, c_fdr_accounts,
          c_dps_schedules, c_dps_accounts, c_savings_accounts,
          c_members, a_expense_categories, b_expense_categories,
          b_journal_lines, b_journal_entries, b_parties,
          a_accounting_periods, b_accounting_periods,
          a_financial_years, b_financial_years,
          a_branches_coa, b_branches_coa,
          a_chart_of_accounts, b_chart_of_accounts,
          a_products, a_branches, a_societies
        CASCADE
      `);
      await client.query(`
        DROP SEQUENCE IF EXISTS
          seq_member_no, seq_member_account_no, seq_product_code, seq_fdr_no,
          seq_loan_no, seq_expense_category_code, seq_journal_no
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
      .filter((file) => !SKIP_FILES.has(file))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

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
