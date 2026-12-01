-- 12.11 bank_reconciliation_items
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS bank_reconciliation_items (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),             -- Item ID
  reconciliation_id    UUID NOT NULL,                                          -- Reconciliation
  bank_transaction_id  UUID NOT NULL,                                          -- Bank transaction
  statement_reference  VARCHAR(100) NOT NULL,                                  -- Statement reference
  matched_amount       NUMERIC(19,4) NOT NULL,                                 -- Matched amount
  status               VARCHAR(30) NOT NULL                                   -- Matched, unmatched
);

COMMIT;
