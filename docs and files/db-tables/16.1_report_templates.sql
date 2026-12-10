-- 16.1 report_templates
-- Group 16
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS report_templates (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- Template ID
  society_id     UUID NOT NULL,                                                -- Society
  report_code    VARCHAR(50) NOT NULL,                                         -- Report code
  name_en        VARCHAR(150) NOT NULL,                                        -- Report name
  name_bn        VARCHAR(150) NOT NULL,                                        -- Bangla name
  configuration  JSONB NOT NULL,                                               -- Report configuration
  is_active      BOOLEAN NOT NULL                                             -- Active status
);

COMMIT;
