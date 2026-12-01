-- 8.4 fdr_withdrawals
-- Group 8
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS fdr_withdrawals (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Withdrawal ID
  society_id        UUID NOT NULL,                                             -- Society
  fdr_account_id    UUID NOT NULL,                                             -- FDR account
  withdrawal_date   DATE NOT NULL,                                             -- Withdrawal date
  principal_amount  NUMERIC(19,4) NOT NULL,                                    -- Principal returned
  profit_amount     NUMERIC(19,4) NOT NULL,                                    -- Payable profit
  penalty_amount    NUMERIC(19,4) NOT NULL,                                    -- Applicable penalty
  total_amount      NUMERIC(19,4) NOT NULL,                                    -- Total payout
  journal_entry_id  UUID,                                                      -- Accounting journal
  approved_by       UUID NOT NULL,                                             -- Approver
  status            VARCHAR(30) NOT NULL                                      -- Pending, approved, paid
);

COMMIT;
