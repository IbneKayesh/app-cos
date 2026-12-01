-- 9.6 loan_disbursements
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_disbursements (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Disbursement ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  loan_account_id    UUID NOT NULL,                                            -- Loan
  disbursement_no    VARCHAR(50) NOT NULL,                                     -- Disbursement reference
  disbursement_date  DATE NOT NULL,                                            -- Date
  gross_amount       NUMERIC(19,4) NOT NULL,                                   -- Gross amount
  deductions         NUMERIC(19,4) NOT NULL,                                   -- Approved deductions
  net_amount         NUMERIC(19,4) NOT NULL,                                   -- Net paid amount
  payment_method     VARCHAR(30) NOT NULL,                                     -- Cash, bank, MFS
  bank_account_id    UUID,                                                     -- Bank account
  journal_entry_id   UUID,                                                     -- Accounting journal
  approved_by        UUID NOT NULL,                                            -- Approver
  paid_by            UUID NOT NULL,                                            -- Cashier
  status             VARCHAR(30) NOT NULL                                     -- Pending, approved, paid
);

COMMIT;
