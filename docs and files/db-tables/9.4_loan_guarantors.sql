-- 9.4 loan_guarantors
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_guarantors (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Guarantor record
  society_id            UUID NOT NULL,                                         -- Society
  loan_account_id       UUID NOT NULL,                                         -- Loan
  guarantor_member_id   UUID NOT NULL,                                         -- Guarantor member
  guarantee_amount      NUMERIC(19,4) NOT NULL,                                -- Guaranteed amount
  guarantee_percentage  NUMERIC(5,2) NOT NULL,                                 -- Guaranteed percentage
  guarantee_date        DATE NOT NULL,                                         -- Guarantee date
  document_path         TEXT NOT NULL,                                         -- Guarantee document
  status                VARCHAR(30) NOT NULL                                  -- Pending, active, released
);

COMMIT;
