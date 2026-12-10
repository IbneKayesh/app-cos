-- 10.2 collections
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS collections (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Collection ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  batch_id           UUID,                                                     -- Collection batch
  member_id          UUID NOT NULL,                                            -- Member
  member_account_id  UUID NOT NULL,                                            -- Receiving account
  collector_id       UUID NOT NULL,                                            -- Collector
  collection_type    VARCHAR(30) NOT NULL,                                     -- Savings, DPS, FDR, loan
  collection_date    DATE NOT NULL,                                            -- Collection date
  amount             NUMERIC(19,4) NOT NULL,                                   -- Collected amount
  payment_method     VARCHAR(30) NOT NULL,                                     -- Cash, bank, MFS
  transaction_id     UUID NOT NULL,                                            -- Main transaction
  receipt_id         UUID,                                                     -- Receipt
  status             VARCHAR(30) NOT NULL,                                     -- Pending, posted, reversed
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()                       -- Creation time
);

COMMIT;
