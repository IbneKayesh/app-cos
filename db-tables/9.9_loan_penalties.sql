-- 9.9 loan_penalties
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_penalties (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),                 -- Penalty ID
  society_id       UUID NOT NULL,                                              -- Society
  loan_account_id  UUID NOT NULL,                                              -- Loan
  schedule_id      UUID,                                                       -- Installment
  penalty_date     DATE NOT NULL,                                              -- Penalty date
  penalty_type     VARCHAR(30) NOT NULL,                                       -- Fixed, percentage
  penalty_amount   NUMERIC(19,4) NOT NULL,                                     -- Amount
  reason           TEXT NOT NULL,                                              -- Reason
  status           VARCHAR(30) NOT NULL                                       -- Pending, waived, paid
);

COMMIT;
