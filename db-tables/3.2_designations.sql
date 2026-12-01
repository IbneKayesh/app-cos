-- 3.2 designations
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS designations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- Designation ID
  society_id   UUID NOT NULL,                                                  -- Society
  name_en      VARCHAR(150) NOT NULL,                                          -- Job title
  name_bn      VARCHAR(150) NOT NULL,                                          -- Bangla title
  description  TEXT NOT NULL                                                  -- Job description
);

COMMIT;
