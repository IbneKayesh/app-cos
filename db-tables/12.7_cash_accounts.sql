-- 12.7 cash_accounts
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS cash_accounts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                      -- Cash account ID
  society_id  UUID NOT NULL,                                                   -- Society
  branch_id   UUID NOT NULL,                                                   -- Branch
  account_id  UUID NOT NULL,                                                   -- Linked ledger
  cash_name   VARCHAR(150) NOT NULL,                                           -- Cash counter name
  cashier_id  UUID,                                                            -- Assigned cashier
  is_active   BOOLEAN NOT NULL                                                -- Active status
);

COMMIT;
