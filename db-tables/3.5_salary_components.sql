-- 3.5 salary_components
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS salary_components (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Component ID
  society_id        UUID NOT NULL,                                             -- Society
  name              VARCHAR(150) NOT NULL,                                     -- Component name
  component_type    VARCHAR(20) NOT NULL,                                      -- EARNING or DEDUCTION
  calculation_type  VARCHAR(30) NOT NULL,                                      -- FIXED or PERCENTAGE
  default_amount    NUMERIC(19,4) NOT NULL,                                    -- Default amount
  is_taxable        BOOLEAN NOT NULL,                                          -- Taxable indicator
  is_active         BOOLEAN NOT NULL                                          -- Active status
);

COMMIT;
