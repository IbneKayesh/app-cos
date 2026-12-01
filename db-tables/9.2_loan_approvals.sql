-- 9.2 loan_approvals
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS loan_approvals (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),             -- Approval ID
  society_id           UUID NOT NULL,                                          -- Society
  loan_application_id  UUID NOT NULL,                                          -- Application
  approval_level       INTEGER NOT NULL,                                       -- Approval sequence
  approver_id          UUID NOT NULL,                                          -- Approving user
  approved_amount      NUMERIC(19,4) NOT NULL,                                 -- Approved amount
  approved_rate        NUMERIC(9,6) NOT NULL,                                  -- Approved rate
  remarks              TEXT NOT NULL,                                          -- Approval comments
  decision             VARCHAR(30) NOT NULL,                                   -- Approved, rejected
  decision_at          TIMESTAMPTZ NOT NULL                                   -- Decision time
);

COMMIT;
