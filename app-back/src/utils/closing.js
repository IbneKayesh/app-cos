import { ApiError } from './http.js';
import { findOrCreateParty } from './journal.js';

const MATURE = 'Mature';
const PREMATURE = 'Premature';

/** Loads an active ASSET ledger used for cash/bank payouts. */
export async function loadCashAccount(client, id) {
  if (!id) throw new ApiError(400, 'cash_account_id is required');
  const result = await client.query(
    `SELECT id, name_en, account_code
       FROM a_chart_of_accounts
      WHERE id = $1 AND account_type = 'ASSET' AND status = 'Active'`,
    [id],
  );
  if (!result.rows[0]) throw new ApiError(400, 'Cash/bank ledger not found or not active');
  return result.rows[0];
}

/** Loads a system ledger by account code for one society. */
export async function loadLedgerByCode(client, societyId, code, label) {
  const result = await client.query(
    `SELECT id, name_en, account_code
       FROM a_chart_of_accounts
      WHERE society_id = $1 AND account_code = $2
      ORDER BY created_at LIMIT 1`,
    [societyId, code],
  );
  if (!result.rows[0]) throw new ApiError(400, `${label} ledger (${code}) not found`);
  return result.rows[0];
}

/** Finds or creates the sub-ledger party for a ledger account. */
export async function ledgerParty(client, account, { branchId, societyId, date, sourceType = 'Income' }) {
  return findOrCreateParty(client, {
    name: account.name_en,
    branchId,
    societyId,
    date,
    sourceType,
    accountId: account.id,
  });
}

/**
 * Normalizes Mature / Premature closing against the maturity date.
 * Premature means the closing date is before maturity_date.
 */
export function resolveClosureType(value, closingDate, maturityDate) {
  const text = String(value || '').trim().toLowerCase();
  if (!text) {
    return closingDate < maturityDate ? PREMATURE : MATURE;
  }
  if (text === 'mature') {
    if (closingDate < maturityDate) {
      throw new ApiError(400, `closing_date must be on or after maturity_date (${maturityDate}) for a mature closing`);
    }
    return MATURE;
  }
  if (text === 'premature' || text === 'pre-mature' || text === 'pre mature') {
    if (closingDate >= maturityDate) {
      throw new ApiError(400, `closing_date must be before maturity_date (${maturityDate}) for a premature closing`);
    }
    return PREMATURE;
  }
  throw new ApiError(400, 'closure_type must be Mature or Premature');
}
