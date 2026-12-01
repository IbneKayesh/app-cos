-- 3.8 salary_slips
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS salary_slips (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Salary slip ID
  society_id        UUID NOT NULL,                                             -- Society
  branch_id         UUID NOT NULL,                                             -- Branch
  salary_period_id  UUID NOT NULL,                                             -- Salary period
  employee_id       UUID NOT NULL,                                             -- Employee
  basic_salary      NUMERIC(19,4) NOT NULL,                                    -- Basic salary
  total_earnings    NUMERIC(19,4) NOT NULL,                                    -- Total earnings
  total_deductions  NUMERIC(19,4) NOT NULL,                                    -- Total deductions
  net_salary        NUMERIC(19,4) NOT NULL,                                    -- Payable salary
  payment_status    VARCHAR(30) NOT NULL,                                      -- Unpaid, paid
  journal_entry_id  UUID,                                                      -- Accounting journal
  paid_at           TIMESTAMPTZ                                               -- Payment date
);

COMMIT;
