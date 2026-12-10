-- 18.3 approval_requests
-- Group 18
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS approval_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Request ID
  society_id      UUID NOT NULL,                                               -- Society
  branch_id       UUID NOT NULL,                                               -- Branch
  workflow_id     UUID NOT NULL,                                               -- Workflow
  reference_type  VARCHAR(50) NOT NULL,                                        -- Related module
  reference_id    UUID NOT NULL,                                               -- Related record
  requested_by    UUID NOT NULL,                                               -- Request creator
  current_step    INTEGER NOT NULL,                                            -- Current approval step
  status          VARCHAR(30) NOT NULL,                                        -- Pending, approved, rejected
  requested_at    TIMESTAMPTZ NOT NULL,                                        -- Request time
  completed_at    TIMESTAMPTZ                                                 -- Completion time
);

COMMIT;
