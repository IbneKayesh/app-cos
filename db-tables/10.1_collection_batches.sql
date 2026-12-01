-- 10.1 collection_batches
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS collection_batches (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- Batch ID
  society_id          UUID NOT NULL,                                           -- Society
  branch_id           UUID NOT NULL,                                           -- Branch
  collector_id        UUID NOT NULL,                                           -- Field collector
  batch_no            VARCHAR(50) NOT NULL,                                    -- Collection batch number
  collection_date     DATE NOT NULL,                                           -- Collection date
  total_transactions  INTEGER NOT NULL,                                        -- Number of collections
  total_amount        NUMERIC(19,4) NOT NULL,                                  -- Total collection
  handed_over_amount  NUMERIC(19,4) NOT NULL,                                  -- Cash handed over
  difference_amount   NUMERIC(19,4) NOT NULL,                                  -- Difference
  status              VARCHAR(30) NOT NULL,                                    -- Open, submitted, verified, closed
  verified_by         UUID,                                                    -- Verifier
  closed_at           TIMESTAMPTZ                                             -- Closing time
);

COMMIT;
