-- 12.10 bank_reconciliations
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS bank_reconciliations (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Reconciliation ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  bank_account_id    UUID NOT NULL,                                            -- Bank account
  statement_date     DATE NOT NULL,                                            -- Statement date
  statement_balance  NUMERIC(19,4) NOT NULL,                                   -- Bank statement balance
  book_balance       NUMERIC(19,4) NOT NULL,                                   -- Ledger balance
  difference_amount  NUMERIC(19,4) NOT NULL,                                   -- Difference
  reconciled_by      UUID NOT NULL,                                            -- User
  reconciled_at      TIMESTAMPTZ NOT NULL,                                     -- Reconciliation time
  status             VARCHAR(30) NOT NULL                                     -- Draft, completed
);

COMMIT;
