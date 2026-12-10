-- 14.1 salary_payments
-- Group 14
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS salary_payments (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Payment ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  salary_slip_id     UUID NOT NULL,                                            -- Salary slip
  payment_date       DATE NOT NULL,                                            -- Payment date
  amount             NUMERIC(19,4) NOT NULL,                                   -- Paid amount
  payment_method_id  UUID NOT NULL,                                            -- Payment method
  bank_account_id    UUID,                                                     -- Bank account
  transaction_id     UUID NOT NULL,                                            -- Transaction
  journal_entry_id   UUID NOT NULL,                                            -- Journal
  paid_by            UUID NOT NULL,                                            -- Paying user
  reference_no       VARCHAR(100) NOT NULL                                    -- Payment reference
);

COMMIT;
