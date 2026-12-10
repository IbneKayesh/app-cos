-- 3.1 departments
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS departments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- Department ID
  society_id   UUID NOT NULL,                                                  -- Society
  name_en      VARCHAR(150) NOT NULL,                                          -- Department name
  name_bn      VARCHAR(150) NOT NULL,                                          -- Bangla name
  description  TEXT NOT NULL,                                                  -- Description
  status       VARCHAR(30) NOT NULL                                           -- Active/inactive
);

COMMIT;
