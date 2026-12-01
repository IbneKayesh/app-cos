-- 13.3 expense_approvals
-- Group 13
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS expense_approvals (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),                     -- Approval ID
  society_id   UUID NOT NULL,                                                  -- Society
  expense_id   UUID NOT NULL,                                                  -- Expense
  approver_id  UUID NOT NULL,                                                  -- Approver
  decision     VARCHAR(30) NOT NULL,                                           -- Approved, rejected
  remarks      TEXT NOT NULL,                                                  -- Remarks
  decided_at   TIMESTAMPTZ NOT NULL                                           -- Decision time
);

COMMIT;
