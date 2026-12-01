'use strict';

const { unprocessable } = require('../../utils/errors');

/**
 * Allocates the next document number inside the caller's transaction.
 *
 *   MEM-000001            (branch/global sequence, no financial year)
 *   RCP-2026-000001       (financial-year scoped)
 *
 * The row lock (FOR UPDATE) is what keeps two concurrent receipts from
 * receiving the same number, so this must run on the same client that inserts
 * the document.
 */
async function nextNumber(client, { societyId, documentType, branchId = null, financialYearId = null }) {
  if (!client) throw new Error('nextNumber requires a transaction client');

  const { rows } = await client.query(
    `SELECT id, prefix, current_number, padding_length, financial_year_id
       FROM number_sequences
      WHERE society_id = $1
        AND document_type = $2
        AND COALESCE(branch_id, '00000000-0000-0000-0000-000000000000'::uuid)
          = COALESCE($3::uuid, '00000000-0000-0000-0000-000000000000'::uuid)
        AND ($4::uuid IS NULL OR financial_year_id = $4::uuid OR financial_year_id IS NULL)
      ORDER BY financial_year_id NULLS LAST
      LIMIT 1
      FOR UPDATE`,
    [societyId, documentType, branchId, financialYearId]
  );

  const sequence = rows[0];
  if (!sequence) {
    throw unprocessable(`No number sequence configured for ${documentType}`);
  }

  const next = Number(sequence.current_number) + 1;
  await client.query(
    'UPDATE number_sequences SET current_number = $1, updated_at = now() WHERE id = $2',
    [next, sequence.id]
  );

  const padded = String(next).padStart(sequence.padding_length, '0');

  if (sequence.financial_year_id) {
    const { rows: years } = await client.query('SELECT year_name FROM financial_years WHERE id = $1', [
      sequence.financial_year_id,
    ]);
    const year = /(\d{4})/.exec(years[0]?.year_name || '')?.[1] || String(new Date().getFullYear());
    return `${sequence.prefix}-${year}-${padded}`;
  }

  return `${sequence.prefix}-${padded}`;
}

module.exports = { nextNumber };
