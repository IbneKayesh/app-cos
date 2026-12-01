-- 9.7 loan_schedules
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_schedules (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Schedule ID
  society_id         UUID NOT NULL,                                            -- Society
  loan_account_id    UUID NOT NULL,                                            -- Loan
  installment_no     INTEGER NOT NULL,                                         -- Installment number
  due_date           DATE NOT NULL,                                            -- Due date
  opening_principal  NUMERIC(19,4) NOT NULL,                                   -- Opening principal
  principal_due      NUMERIC(19,4) NOT NULL,                                   -- Principal portion
  interest_due       NUMERIC(19,4) NOT NULL,                                   -- Interest portion
  total_due          NUMERIC(19,4) NOT NULL,                                   -- Total installment
  paid_principal     NUMERIC(19,4) NOT NULL,                                   -- Principal paid
  paid_interest      NUMERIC(19,4) NOT NULL,                                   -- Interest paid
  paid_amount        NUMERIC(19,4) NOT NULL,                                   -- Total paid
  closing_principal  NUMERIC(19,4) NOT NULL,                                   -- Remaining principal
  status             VARCHAR(30) NOT NULL                                     -- Pending, partial, paid, overdue
);

COMMIT;
