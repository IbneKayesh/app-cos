-- 2.5 parties
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_parties (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Party ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  chart_of_accounts_id  UUID, --chart of account id  NOT NULL
  account_id            UUID NOT NULL, --c_employee_accounts.id, c_savings_accounts.id
  source_type           VARCHAR(50) NOT NULL,                                  -- Source module
  party_name            VARCHAR(50) NOT NULL,                                  -- Party name
  party_date            DATE NOT NULL,                                         -- Party date
  party_address         VARCHAR(30),                                  -- Party address
  current_balance               NUMERIC(19,6) NOT NULL DEFAULT 0,                        -- current balance
  minimum_balance               NUMERIC(19,6) NOT NULL DEFAULT 0,                        -- minimum balance
  maximum_balance               NUMERIC(19,6) NOT NULL DEFAULT 0,                        -- maximum balance
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                 -- Creation time
);

COMMIT;

--source_type :: member accounts, 