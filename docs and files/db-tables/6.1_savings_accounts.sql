-- 6.1 savings_accounts
-- Group 6
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS savings_accounts (
  id                            UUID PRIMARY KEY DEFAULT gen_random_uuid(),    -- Savings record ID
  society_id                    UUID NOT NULL,                                 -- Society
  branch_id                     UUID NOT NULL,                                 -- Branch
  member_account_id             UUID NOT NULL UNIQUE,                          -- Main member account
  minimum_balance               NUMERIC(19,4) NOT NULL,                        -- Required minimum balance
  opening_deposit               NUMERIC(19,4) NOT NULL,                        -- Initial deposit
  profit_rate                   NUMERIC(9,6) NOT NULL,                         -- Savings profit rate
  profit_calculation_method     VARCHAR(30) NOT NULL,                          -- Daily balance, monthly balance, etc.
  withdrawal_limit              NUMERIC(19,4) NOT NULL,                        -- Withdrawal limit
  last_profit_calculation_date  DATE NOT NULL,                                 -- Last calculation date
  created_at                    TIMESTAMPTZ NOT NULL DEFAULT now()            -- Creation time
);

COMMIT;
