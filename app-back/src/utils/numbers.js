/** Prefix used for product and member-account numbers. */
export const CATEGORY_PREFIX = {
  SAVINGS: 'SAV',
  DPS: 'DPS',
  FDR: 'FDR',
  LOAN: 'LN',
};

/**
 * Generates the next number for a society by splitting the numeric suffix of
 * the existing numbers, taking the highest one and adding 1. Numbering is
 * therefore independent per society: every society starts at 1.
 *
 *   nextNumber(query, { table: 'c_members', column: 'member_no',
 *     prefix: 'MEM', pad: 3, societyId })                       -> MEM-003
 *
 * Transaction numbers also carry the voucher date as dd-mm-yy and restart each
 * day because the lookup is restricted to that journal date:
 *
 *   nextNumber(query, { table: 'b_journal_entries', column: 'journal_no',
 *     prefix: 'JV', pad: 4, societyId, date: '2026-12-11',
 *     filterColumn: 'journal_date', filterValue: '2026-12-11',
 *     includeDate: true })                             -> JV-11-12-26-0001
 */
export async function nextNumber(
  runner,
  {
    table,
    column,
    prefix,
    pad = 3,
    societyId,
    date = null,
    filterColumn = null,
    filterValue = null,
    includeDate = false,
  },
) {
  // Accept either the pool query function or a transaction client.
  const run = typeof runner === 'function' ? runner : runner.query.bind(runner);

  const values = [societyId];
  let where = 'society_id = $1';
  if (filterColumn) {
    values.push(filterValue);
    where += ` AND ${filterColumn} = $${values.length}`;
  }

  const result = await run(
    `SELECT COALESCE(MAX((substring(${column} from '([0-9]+)$'))::bigint), 0) + 1 AS next
       FROM ${table}
      WHERE ${where}`,
    values,
  );

  const sequence = String(result.rows[0].next).padStart(pad, '0');
  if (!includeDate) return `${prefix}-${sequence}`;

  const voucherDate = new Date(`${date}T00:00:00Z`);
  const dd = String(voucherDate.getUTCDate()).padStart(2, '0');
  const mm = String(voucherDate.getUTCMonth() + 1).padStart(2, '0');
  const yy = String(voucherDate.getUTCFullYear()).slice(-2);
  return `${prefix}-${dd}-${mm}-${yy}-${sequence}`;
}
