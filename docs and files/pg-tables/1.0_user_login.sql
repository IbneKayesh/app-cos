-- 1.0 user login
-- Group 1
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS a_user_login (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Unique society ID
  society_id    UUID NOT NULL,                                                 -- Parent society
  branch_id    UUID NOT NULL,                                                 -- Parent society
  user_id    UUID NOT NULL,                                                 -- Parent society
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
