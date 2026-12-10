-- 9.11 loan_closures
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_closures (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Closure ID
  society_id             UUID NOT NULL,                                        -- Society
  loan_account_id        UUID NOT NULL,                                        -- Loan
  closure_date           DATE NOT NULL,                                        -- Closure date
  outstanding_principal  NUMERIC(19,4) NOT NULL,                               -- Remaining principal
  outstanding_interest   NUMERIC(19,4) NOT NULL,                               -- Remaining interest
  other_charges          NUMERIC(19,4) NOT NULL,                               -- Other charges
  total_settlement       NUMERIC(19,4) NOT NULL,                               -- Settlement amount
  transaction_id         UUID NOT NULL,                                        -- Settlement transaction
  approved_by            UUID NOT NULL,                                        -- Approver
  status                 VARCHAR(30) NOT NULL                                 -- Pending, completed
);

COMMIT;
