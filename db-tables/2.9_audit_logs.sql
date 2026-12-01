-- 2.9 audit_logs
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                      -- Audit ID
  society_id  UUID,                                                            -- Society
  branch_id   UUID,                                                            -- Branch
  user_id     UUID,                                                            -- Acting user
  action      VARCHAR(100) NOT NULL,                                           -- Action performed
  module      VARCHAR(100) NOT NULL,                                           -- Module
  table_name  VARCHAR(100) NOT NULL,                                           -- Affected table
  record_id   UUID NOT NULL,                                                   -- Affected record
  old_values  JSONB NOT NULL,                                                  -- Previous values
  new_values  JSONB NOT NULL,                                                  -- New values
  ip_address  INET NOT NULL,                                                   -- User IP
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()                              -- Activity time
);

COMMIT;
