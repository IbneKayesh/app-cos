-- 1.3 society_settings
-- Group 1
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS society_settings (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- Setting ID
  society_id     UUID NOT NULL,                                                -- Society
  setting_key    VARCHAR(150) NOT NULL,                                        -- Setting identifier
  setting_value  JSONB NOT NULL,                                               -- Setting value
  description    TEXT NOT NULL,                                                -- Setting description
  updated_by     UUID NOT NULL,                                                -- Updating user
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()                           -- Update time
);

COMMIT;
