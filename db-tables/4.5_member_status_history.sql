-- 4.5 member_status_history
-- Group 4
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS member_status_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                      -- History ID
  society_id  UUID NOT NULL,                                                   -- Society
  member_id   UUID NOT NULL,                                                   -- Member
  old_status  VARCHAR(30) NOT NULL,                                            -- Previous status
  new_status  VARCHAR(30) NOT NULL,                                            -- New status
  reason      TEXT NOT NULL,                                                   -- Reason
  changed_by  UUID NOT NULL,                                                   -- User
  changed_at  TIMESTAMPTZ NOT NULL                                            -- Change time
);

COMMIT;
