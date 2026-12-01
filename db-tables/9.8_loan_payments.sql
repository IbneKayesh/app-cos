-- 9.8 loan_payments
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_payments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Payment ID
  society_id        UUID NOT NULL,                                             -- Society
  branch_id         UUID NOT NULL,                                             -- Branch
  loan_account_id   UUID NOT NULL,                                             -- Loan
  transaction_id    UUID NOT NULL,                                             -- Main transaction
  payment_date      DATE NOT NULL,                                             -- Payment date
  total_amount      NUMERIC(19,4) NOT NULL,                                    -- Received amount
  principal_amount  NUMERIC(19,4) NOT NULL,                                    -- Principal portion
  interest_amount   NUMERIC(19,4) NOT NULL,                                    -- Interest portion
  penalty_amount    NUMERIC(19,4) NOT NULL,                                    -- Penalty portion
  advance_amount    NUMERIC(19,4) NOT NULL,                                    -- Advance portion
  collected_by      UUID NOT NULL,                                             -- Collector
  receipt_id        UUID,                                                      -- Receipt
  status            VARCHAR(30) NOT NULL                                      -- Posted, reversed
);

COMMIT;
