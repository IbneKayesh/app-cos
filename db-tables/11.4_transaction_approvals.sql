-- 11.4 transaction_approvals
-- Group 11
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS transaction_approvals (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Approval ID
  society_id      UUID NOT NULL,                                               -- Society
  transaction_id  UUID NOT NULL,                                               -- Transaction
  approval_level  INTEGER NOT NULL,                                            -- Approval sequence
  approver_id     UUID NOT NULL,                                               -- Approver
  decision        VARCHAR(30) NOT NULL,                                        -- Approved, rejected
  remarks         TEXT NOT NULL,                                               -- Comments
  decided_at      TIMESTAMPTZ NOT NULL                                        -- Decision time
);

COMMIT;
