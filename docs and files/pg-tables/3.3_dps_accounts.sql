-- 3.5 dps_accounts
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_dps_accounts (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),        -- DPS ID
  society_id                UUID NOT NULL,                                     -- Society
  branch_id                 UUID NOT NULL,                                     -- Branch
  member_id                 UUID NOT NULL,                              -- Owning member (c_members)
  product_id                UUID NOT NULL,                                -- Financial product
  chart_of_accounts_id      UUID,                                         -- chart of accounts
  sub_ledger_id             UUID,                                 -- Sub-ledger party (b_parties, update later)
  savings_id                UUID,                                 -- Linked savings account
  dps_account_no            VARCHAR(50) NOT NULL,                                     -- Unique account number
  installment_amount        NUMERIC(19,6) NOT NULL,                            -- Installment amount
  frequency                 VARCHAR(30) NOT NULL,                              -- Daily, weekly, monthly, half-yearly, yearly
  start_date                DATE NOT NULL,                                     -- Starting date
  maturity_date             DATE NOT NULL,                                     -- Maturity date
  duration                  INTEGER NOT NULL,                                  -- Total duration
  duration_unit             VARCHAR(20) NOT NULL,                              -- Days, months, years
  total_installments        INTEGER NOT NULL,                                  -- Expected installments
  profit_rate               NUMERIC(9,6) NOT NULL,                             -- Profit rate
  calculation_method        VARCHAR(50) NOT NULL,                              -- DPS calculation method
  expected_maturity_amount  NUMERIC(19,6) NOT NULL,                            -- Expected maturity value
  closing_maturity_amount   NUMERIC(19,6) NOT NULL,                            -- Expected maturity value
  status                    VARCHAR(20) NOT NULL,                                     -- Pending, active, inactive, closed, blocked, stopped, matured, defaulted
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
