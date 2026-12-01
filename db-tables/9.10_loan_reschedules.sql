-- 9.10 loan_reschedules
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_reschedules (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Reschedule ID
  society_id             UUID NOT NULL,                                        -- Society
  loan_account_id        UUID NOT NULL,                                        -- Loan
  old_maturity_date      DATE NOT NULL,                                        -- Previous maturity
  new_maturity_date      DATE NOT NULL,                                        -- Revised maturity
  previous_installments  INTEGER NOT NULL,                                     -- Previous count
  new_installments       INTEGER NOT NULL,                                     -- Revised count
  outstanding_amount     NUMERIC(19,4) NOT NULL,                               -- Outstanding amount
  reason                 TEXT NOT NULL,                                        -- Rescheduling reason
  approved_by            UUID NOT NULL,                                        -- Approver
  approved_at            TIMESTAMPTZ NOT NULL                                 -- Approval time
);

COMMIT;
