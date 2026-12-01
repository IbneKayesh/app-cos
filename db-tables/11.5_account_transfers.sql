-- 11.5 account_transfers
-- Group 11
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS account_transfers (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),                 -- Transfer ID
  society_id       UUID NOT NULL,                                              -- Society
  branch_id        UUID NOT NULL,                                              -- Initiating branch
  from_account_id  UUID NOT NULL,                                              -- Source account
  to_account_id    UUID NOT NULL,                                              -- Destination account
  amount           NUMERIC(19,4) NOT NULL,                                     -- Transfer amount
  transfer_date    DATE NOT NULL,                                              -- Transfer date
  reference_no     VARCHAR(50) NOT NULL,                                       -- Transfer reference
  transaction_id   UUID NOT NULL,                                              -- Main transaction
  status           VARCHAR(30) NOT NULL                                       -- Pending, approved, posted
);

COMMIT;
