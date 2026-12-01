-- 16.2 report_exports
-- Group 16
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS report_exports (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),                    -- Export ID
  society_id    UUID NOT NULL,                                                 -- Society
  branch_id     UUID,                                                          -- Branch
  report_code   VARCHAR(50) NOT NULL,                                          -- Report type
  format        VARCHAR(20) NOT NULL,                                          -- PDF, XLSX, CSV
  filter_data   JSONB NOT NULL,                                                -- Applied filters
  file_path     TEXT NOT NULL,                                                 -- Generated file
  generated_by  UUID NOT NULL,                                                 -- User
  generated_at  TIMESTAMPTZ NOT NULL                                          -- Generation time
);

COMMIT;
