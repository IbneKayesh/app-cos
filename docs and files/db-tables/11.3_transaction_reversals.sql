-- 11.3 transaction_reversals
-- Group 11
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS transaction_reversals (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),         -- Reversal ID
  society_id               UUID NOT NULL,                                      -- Society
  original_transaction_id  UUID NOT NULL,                                      -- Original transaction
  reversal_transaction_id  UUID NOT NULL,                                      -- Reversal transaction
  reason                   TEXT NOT NULL,                                      -- Reversal reason
  reversed_by              UUID NOT NULL,                                      -- User
  reversed_at              TIMESTAMPTZ NOT NULL                               -- Reversal time
);

COMMIT;
