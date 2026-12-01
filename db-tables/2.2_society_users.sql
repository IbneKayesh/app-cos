-- 2.2 society_users
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS society_users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                      -- Assignment ID
  society_id  UUID NOT NULL,                                                   -- Society
  user_id     UUID NOT NULL,                                                   -- User
  is_owner    BOOLEAN NOT NULL,                                                -- Society administrator flag
  status      VARCHAR(30) NOT NULL,                                            -- Membership status
  joined_at   TIMESTAMPTZ NOT NULL                                            -- Assignment date
);

COMMIT;
