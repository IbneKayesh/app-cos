-- 12.8 bank_accounts
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS bank_accounts (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),        -- Bank account ID
  society_id                UUID NOT NULL,                                     -- Society
  branch_id                 UUID NOT NULL,                                     -- Branch
  account_id                UUID NOT NULL,                                     -- Linked ledger
  bank_name                 VARCHAR(150) NOT NULL,                             -- Bank name
  branch_name               VARCHAR(150) NOT NULL,                             -- Bank branch
  account_name              VARCHAR(150) NOT NULL,                             -- Bank account holder
  account_number_encrypted  TEXT NOT NULL,                                     -- Encrypted bank account number
  routing_number            VARCHAR(30) NOT NULL,                              -- Routing number
  account_type              VARCHAR(30) NOT NULL,                              -- Current, savings
  opening_balance           NUMERIC(19,4) NOT NULL,                            -- Opening balance
  status                    VARCHAR(30) NOT NULL                              -- Active, inactive
);

COMMIT;
