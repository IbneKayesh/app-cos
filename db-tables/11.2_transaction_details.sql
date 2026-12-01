-- 11.2 transaction_details
-- Group 11
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS transaction_details (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Detail ID
  society_id         UUID NOT NULL,                                            -- Society
  transaction_id     UUID NOT NULL,                                            -- Transaction
  member_account_id  UUID,                                                     -- Financial account
  debit_amount       NUMERIC(19,4) NOT NULL,                                   -- Debit amount
  credit_amount      NUMERIC(19,4) NOT NULL,                                   -- Credit amount
  description        TEXT NOT NULL                                            -- Detail description
);

COMMIT;
