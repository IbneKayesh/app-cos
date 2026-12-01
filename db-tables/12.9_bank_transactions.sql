-- 12.9 bank_transactions
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS bank_transactions (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Bank transaction ID
  society_id             UUID NOT NULL,                                        -- Society
  branch_id              UUID NOT NULL,                                        -- Branch
  bank_account_id        UUID NOT NULL,                                        -- Bank account
  transaction_date       DATE NOT NULL,                                        -- Transaction date
  reference_no           VARCHAR(100) NOT NULL,                                -- Bank reference
  description            TEXT NOT NULL,                                        -- Description
  debit_amount           NUMERIC(19,4) NOT NULL,                               -- Bank debit
  credit_amount          NUMERIC(19,4) NOT NULL,                               -- Bank credit
  journal_entry_id       UUID,                                                 -- Journal reference
  reconciliation_status  VARCHAR(30) NOT NULL                                 -- Unmatched, matched
);

COMMIT;
