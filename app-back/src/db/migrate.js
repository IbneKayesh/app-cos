import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, closePool } from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// repo root -> "docs and files/pg-tables"
const SQL_DIR = path.resolve(__dirname, '../../../docs and files/pg-tables');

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
          a_user_login,
          b_audit_logs,
          c_member_group_payouts, c_member_group_deposits,
          c_member_group_members, c_member_groups,
          c_loan_penalties, c_loan_schedules, c_loan_accounts, c_fdr_accounts,
          c_dps_schedules, c_dps_accounts, c_savings_accounts,
          c_members, b_expense_categories,
          b_journal_lines, b_journal_entries, b_parties, b_accounting_periods,
          b_financial_years, b_branches_coa, b_chart_of_accounts,
          a_products, a_branches, a_societies
        CASCADE
      `);
      // Keep this even though 4.3 drops the sequences: a --fresh database that
      // never ran 4.3 would otherwise fail when 4.2 recreates them.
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

    const files = fs
      .readdirSync(SQL_DIR)
      .filter((file) => file.endsWith('.sql'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    let ran = 0;

    for (const file of files) {
      if (applied.has(file)) continue;

      // Each file manages its own BEGIN/COMMIT block.
      await client.query(fs.readFileSync(path.join(SQL_DIR, file), 'utf8'));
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
