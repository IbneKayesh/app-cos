-- 2.6 role_permissions
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS role_permissions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- ID
  role_id        UUID NOT NULL,                                                -- Role
  permission_id  UUID NOT NULL,                                                -- Permission
  granted        BOOLEAN NOT NULL                                             -- Permission enabled
);

COMMIT;
