-- 18.4 approval_request_actions
-- Group 18
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS approval_request_actions (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),             -- Action ID
  approval_request_id  UUID NOT NULL,                                          -- Approval request
  step_number          INTEGER NOT NULL,                                       -- Approval step
  user_id              UUID NOT NULL,                                          -- Acting user
  decision             VARCHAR(30) NOT NULL,                                   -- Approved, rejected, returned
  remarks              TEXT NOT NULL,                                          -- Comments
  action_at            TIMESTAMPTZ NOT NULL                                   -- Action time
);

COMMIT;
