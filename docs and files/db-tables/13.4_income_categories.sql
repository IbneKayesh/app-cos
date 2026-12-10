-- 13.4 income_categories
-- Group 13
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS income_categories (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- Category ID
  society_id   UUID NOT NULL,                                                  -- Society
  parent_id    UUID,                                                           -- Parent category
  name_en      VARCHAR(150) NOT NULL,                                          -- Income category
  name_bn      VARCHAR(150) NOT NULL,                                          -- Bangla category
  account_id   UUID NOT NULL,                                                  -- Linked income ledger
  description  TEXT NOT NULL,                                                  -- Description
  is_active    BOOLEAN NOT NULL                                               -- Active status
);

COMMIT;
