-- 2.4 roles
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS roles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Role ID
  society_id      UUID,                                                        -- Society-specific or global role
  name            VARCHAR(100) NOT NULL,                                       -- Role name
  name_bn         VARCHAR(100) NOT NULL,                                       -- Bangla role name
  description     TEXT NOT NULL,                                               -- Role description
  is_system_role  BOOLEAN NOT NULL,                                            -- Protected system role
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()                          -- Creation time
);

COMMIT;
