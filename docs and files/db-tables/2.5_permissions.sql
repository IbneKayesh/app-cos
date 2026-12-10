-- 2.5 permissions
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS permissions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Permission ID
  permission_key  VARCHAR(150) NOT NULL UNIQUE,                                -- Permission identifier
  module          VARCHAR(100) NOT NULL,                                       -- Module name
  action          VARCHAR(50) NOT NULL,                                        -- View, create, update, approve, delete
  description     TEXT NOT NULL                                               -- Permission purpose
);

COMMIT;
