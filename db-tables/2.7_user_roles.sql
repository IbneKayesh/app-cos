-- 2.7 user_roles
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS user_roles (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- ID
  society_id   UUID NOT NULL,                                                  -- Society
  branch_id    UUID,                                                           -- Branch-specific assignment
  user_id      UUID NOT NULL,                                                  -- User
  role_id      UUID NOT NULL,                                                  -- Role
  assigned_by  UUID NOT NULL,                                                  -- Assigning administrator
  assigned_at  TIMESTAMPTZ NOT NULL                                           -- Assignment time
);

COMMIT;
