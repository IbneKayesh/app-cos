-- 18.1 approval_workflows
-- Group 18
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS approval_workflows (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- Workflow ID
  society_id     UUID NOT NULL,                                                -- Society
  module         VARCHAR(100) NOT NULL,                                        -- Loan, expense, withdrawal, etc.
  workflow_name  VARCHAR(150) NOT NULL,                                        -- Workflow name
  description    TEXT NOT NULL,                                                -- Description
  is_active      BOOLEAN NOT NULL                                             -- Active status
);

COMMIT;
