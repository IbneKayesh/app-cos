-- 3.7 salary_periods
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS salary_periods (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),                    -- Period ID
  society_id    UUID NOT NULL,                                                 -- Society
  branch_id     UUID,                                                          -- Branch
  period_name   VARCHAR(100) NOT NULL,                                         -- Salary month
  start_date    DATE NOT NULL,                                                 -- Period start
  end_date      DATE NOT NULL,                                                 -- Period end
  payment_date  DATE NOT NULL,                                                 -- Salary payment date
  status        VARCHAR(30) NOT NULL                                          -- Draft, approved, paid
);

COMMIT;
