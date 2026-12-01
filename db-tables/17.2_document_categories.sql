-- 17.2 document_categories
-- Group 17
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS document_categories (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- Category ID
  society_id   UUID NOT NULL,                                                  -- Society
  name_en      VARCHAR(150) NOT NULL,                                          -- Category name
  name_bn      VARCHAR(150) NOT NULL,                                          -- Bangla name
  description  TEXT NOT NULL,                                                  -- Description
  is_active    BOOLEAN NOT NULL                                               -- Active status
);

COMMIT;
