-- 3.6 employee_salary_structures
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS employee_salary_structures (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Structure ID
  society_id      UUID NOT NULL,                                               -- Society
  employee_id     UUID NOT NULL,                                               -- Employee
  component_id    UUID NOT NULL,                                               -- Salary component
  amount          NUMERIC(19,4) NOT NULL,                                      -- Salary amount
  effective_from  DATE NOT NULL,                                               -- Effective date
  effective_to    DATE                                                        -- End date
);

COMMIT;
