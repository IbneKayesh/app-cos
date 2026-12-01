-- 10.7 daily_collection_summaries
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS daily_collection_summaries (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Summary ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  collector_id       UUID NOT NULL,                                            -- Collector
  collection_date    DATE NOT NULL,                                            -- Collection date
  savings_total      NUMERIC(19,4) NOT NULL,                                   -- Savings collection
  dps_total          NUMERIC(19,4) NOT NULL,                                   -- DPS collection
  fdr_total          NUMERIC(19,4) NOT NULL,                                   -- FDR collection
  loan_total         NUMERIC(19,4) NOT NULL,                                   -- Loan collection
  total_collection   NUMERIC(19,4) NOT NULL,                                   -- Grand total
  transaction_count  INTEGER NOT NULL                                         -- Transaction count
);

COMMIT;
