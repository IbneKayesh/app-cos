-- 2.3 user_branch_assignments
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS user_branch_assignments (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- Assignment ID
  society_id   UUID NOT NULL,                                                  -- Society
  branch_id    UUID NOT NULL,                                                  -- Branch
  user_id      UUID NOT NULL,                                                  -- User
  is_primary   BOOLEAN NOT NULL,                                               -- Primary branch
  assigned_at  TIMESTAMPTZ NOT NULL                                           -- Assignment date
);

COMMIT;
