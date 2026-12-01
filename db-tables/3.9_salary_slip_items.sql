-- 3.9 salary_slip_items
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS salary_slip_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Item ID
  salary_slip_id  UUID NOT NULL,                                               -- Salary slip
  component_id    UUID NOT NULL,                                               -- Component
  component_name  VARCHAR(150) NOT NULL,                                       -- Component snapshot
  component_type  VARCHAR(20) NOT NULL,                                        -- Earning/deduction
  amount          NUMERIC(19,4) NOT NULL                                      -- Amount
);

COMMIT;
