-- 10.3 cash_handovers
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS cash_handovers (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Handover ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  batch_id           UUID NOT NULL,                                            -- Collection batch
  collector_id       UUID NOT NULL,                                            -- Collector
  received_by        UUID NOT NULL,                                            -- Cashier
  handover_date      TIMESTAMPTZ NOT NULL,                                     -- Handover time
  expected_amount    NUMERIC(19,4) NOT NULL,                                   -- Expected cash
  actual_amount      NUMERIC(19,4) NOT NULL,                                   -- Actual cash
  difference_amount  NUMERIC(19,4) NOT NULL,                                   -- Cash difference
  remarks            TEXT NOT NULL,                                            -- Remarks
  status             VARCHAR(30) NOT NULL                                     -- Pending, verified
);

COMMIT;
