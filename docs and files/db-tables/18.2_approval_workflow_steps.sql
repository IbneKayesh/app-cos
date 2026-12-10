-- 18.2 approval_workflow_steps
-- Group 18
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS approval_workflow_steps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Step ID
  workflow_id     UUID NOT NULL,                                               -- Workflow
  step_number     INTEGER NOT NULL,                                            -- Approval order
  role_id         UUID NOT NULL,                                               -- Required role
  minimum_amount  NUMERIC(19,4) NOT NULL,                                      -- Minimum amount condition
  maximum_amount  NUMERIC(19,4) NOT NULL,                                      -- Maximum amount condition
  is_required     BOOLEAN NOT NULL                                            -- Mandatory approval
);

COMMIT;
