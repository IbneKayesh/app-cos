-- 15.6 profit_approvals
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS profit_approvals (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Approval ID
  society_id        UUID NOT NULL,                                             -- Society
  profit_period_id  UUID NOT NULL,                                             -- Period
  approver_id       UUID NOT NULL,                                             -- Approver
  decision          VARCHAR(30) NOT NULL,                                      -- Approved, rejected
  remarks           TEXT NOT NULL,                                             -- Remarks
  approved_at       TIMESTAMPTZ NOT NULL                                      -- Approval time
);

COMMIT;
