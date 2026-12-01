-- 14.2 employee_advances
-- Group 14
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS employee_advances (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- Advance ID
  society_id          UUID NOT NULL,                                           -- Society
  branch_id           UUID NOT NULL,                                           -- Branch
  employee_id         UUID NOT NULL,                                           -- Employee
  advance_date        DATE NOT NULL,                                           -- Advance date
  amount              NUMERIC(19,4) NOT NULL,                                  -- Advance amount
  recovered_amount    NUMERIC(19,4) NOT NULL,                                  -- Recovered amount
  outstanding_amount  NUMERIC(19,4) NOT NULL,                                  -- Remaining advance
  journal_entry_id    UUID,                                                    -- Journal
  status              VARCHAR(30) NOT NULL                                    -- Pending, approved, recovered
);

COMMIT;
