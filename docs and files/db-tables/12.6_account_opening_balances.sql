-- 12.6 account_opening_balances
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS account_opening_balances (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Opening balance ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  financial_year_id  UUID NOT NULL,                                            -- Financial year
  account_id         UUID NOT NULL,                                            -- Ledger account
  debit_balance      NUMERIC(19,4) NOT NULL,                                   -- Opening debit
  credit_balance     NUMERIC(19,4) NOT NULL,                                   -- Opening credit
  member_account_id  UUID,                                                     -- Member subledger
  opening_date       DATE NOT NULL                                            -- Opening date
);

COMMIT;
