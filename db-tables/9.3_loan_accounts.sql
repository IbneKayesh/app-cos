-- 9.3 loan_accounts
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_accounts (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Loan ID
  society_id             UUID NOT NULL,                                        -- Society
  branch_id              UUID NOT NULL,                                        -- Branch
  member_account_id      UUID NOT NULL UNIQUE,                                 -- Main member account
  loan_application_id    UUID NOT NULL,                                        -- Original application
  loan_amount            NUMERIC(19,4) NOT NULL,                               -- Approved principal
  disbursed_amount       NUMERIC(19,4) NOT NULL,                               -- Actual disbursement
  interest_rate          NUMERIC(9,6) NOT NULL,                                -- Loan rate
  calculation_method     VARCHAR(50) NOT NULL,                                 -- Flat, reducing balance
  installment_frequency  VARCHAR(30) NOT NULL,                                 -- Daily, weekly, monthly
  installment_count      INTEGER NOT NULL,                                     -- Total installments
  start_date             DATE NOT NULL,                                        -- Loan start
  first_due_date         DATE NOT NULL,                                        -- First installment
  maturity_date          DATE NOT NULL,                                        -- Loan maturity
  outstanding_principal  NUMERIC(19,4) NOT NULL,                               -- Current principal balance
  outstanding_interest   NUMERIC(19,4) NOT NULL,                               -- Outstanding interest
  status                 VARCHAR(30) NOT NULL                                 -- Active, overdue, closed, defaulted
);

COMMIT;
