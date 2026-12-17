import { ApiError } from './http.js';
import { roundMoney } from './journal.js';

/**
 * Loads one savings account with its member, ledger and live balance.
 * Balance = opening deposit + credits - debits on active journal entries.
 */
export async function loadSavingsAccount(client, id, { requireActive = true } = {}) {
  if (!id) throw new ApiError(400, 'savings_id is required');
  const result = await client.query(
    `SELECT t.id, t.society_id, t.branch_id, t.member_id,
            t.status, t.chart_of_accounts_id, t.sub_ledger_id,
            t.opening_deposit, t.minimum_balance, t.withdrawal_limit,
            t.savings_account_no, m.name_en AS member_name, m.member_no
       FROM c_savings_accounts t
       JOIN b_members m ON m.id = t.member_id
      WHERE t.id = $1`,
    [id],
  );
  const account = result.rows[0];
  if (!account) throw new ApiError(404, 'Savings account not found');
  if (requireActive && account.status !== 'Active') {
    throw new ApiError(400, `Savings account ${account.savings_account_no} is not Active`);
  }
  if (!account.chart_of_accounts_id) {
    throw new ApiError(
      400,
      `Savings account ${account.savings_account_no} has no ledger account`,
    );
  }
  if (!account.sub_ledger_id) {
    throw new ApiError(
      400,
      `Savings account ${account.savings_account_no} has no sub-ledger party`,
    );
  }

  const movement = await client.query(
    `SELECT COALESCE(sum(l.credit - l.debit), 0) AS net
       FROM d_journal_lines l
       JOIN d_journal_entries j ON j.id = l.journal_entry_id
      WHERE l.account_id = $1
        AND l.party_id = $2
        AND j.status = 'Active'`,
    [account.chart_of_accounts_id, account.sub_ledger_id],
  );
  account.ledger_account_id = account.chart_of_accounts_id;
  account.party_id = account.sub_ledger_id;
  account.balance = roundMoney(
    Number(account.opening_deposit) + Number(movement.rows[0]?.net ?? 0),
  );
  return account;
}

/** Loads one savings account by its sub-ledger party id. */
export async function loadSavingsAccountByParty(client, partyId, options = {}) {
  if (!partyId) throw new ApiError(400, 'party_id is required');
  const result = await client.query(
    `SELECT id FROM c_savings_accounts WHERE sub_ledger_id = $1`,
    [partyId],
  );
  if (!result.rows[0]) throw new ApiError(404, 'Savings account not found for this party');
  return loadSavingsAccount(client, result.rows[0].id, options);
}

/** Throws when a debit would take a savings account below its minimum balance. */
export function assertSavingsDebit(account, amount, { label = 'Savings account' } = {}) {
  const minimum = Math.max(0, Number(account.minimum_balance ?? 0));
  if (roundMoney(account.balance - amount) < minimum - 0.0001) {
    throw new ApiError(
      400,
      `${label} ${account.savings_account_no} has insufficient balance. Available: ${roundMoney(account.balance - minimum)}`,
    );
  }
}

/** Throws when a debit is more than the account withdrawal limit (when set). */
export function assertWithdrawalLimit(account, amount) {
  const limit = Number(account.withdrawal_limit ?? 0);
  if (limit > 0 && amount > limit + 0.0001) {
    throw new ApiError(
      400,
      `Amount exceeds the withdrawal limit (${roundMoney(limit)}) of savings account ${account.savings_account_no}`,
    );
  }
}
