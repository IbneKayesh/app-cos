-- 9.1 loan_applications
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_applications (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),          -- Application ID
  society_id              UUID NOT NULL,                                       -- Society
  branch_id               UUID NOT NULL,                                       -- Application branch
  member_id               UUID NOT NULL,                                       -- Applicant
  application_no          VARCHAR(50) NOT NULL,                                -- Application number
  product_type_id         UUID NOT NULL,                                       -- Loan product
  requested_amount        NUMERIC(19,4) NOT NULL,                              -- Requested loan
  purpose                 TEXT NOT NULL,                                       -- Loan purpose
  requested_duration      INTEGER NOT NULL,                                    -- Requested duration
  duration_unit           VARCHAR(20) NOT NULL,                                -- Months, years
  application_date        DATE NOT NULL,                                       -- Application date
  proposed_interest_rate  NUMERIC(9,6) NOT NULL,                               -- Proposed rate
  status                  VARCHAR(30) NOT NULL,                                -- Pending, approved, rejected
  created_by              UUID NOT NULL                                       -- Applicant processing user
);

COMMIT;
