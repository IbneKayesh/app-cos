-- 3.5 fdr_accounts
-- Group 3
-- Fixed Deposit Receipt accounts. Each FDR belongs to one member account and
-- posts to a ledger through its own sub-ledger party.

BEGIN;

CREATE TABLE IF NOT EXISTS c_fdr_accounts (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),       -- FDR record ID
  society_id                UUID NOT NULL,                                    -- Society
  branch_id                 UUID NOT NULL,                                    -- Branch
  member_id                 UUID NOT NULL,                                    -- Owning member (c_members)
  product_id                UUID NOT NULL,                                -- Financial product
  chart_of_accounts_id      UUID,                                         -- chart of accounts
  sub_ledger_id             UUID,                                         -- Sub-ledger party (b_parties, update later)
  savings_id                UUID,                                 -- Linked savings account
  fdr_account_no                VARCHAR(50) NOT NULL,                                     -- Unique account number
  principal_amount          NUMERIC(19,4) NOT NULL,                           -- Deposited principal
  profit_rate               NUMERIC(9,6) NOT NULL,                            -- Profit rate
  start_date                DATE NOT NULL,                                    -- Deposit date
  maturity_date             DATE NOT NULL,                                    -- Maturity date
  duration                  INTEGER NOT NULL,                                 -- Total duration
  duration_unit             VARCHAR(20) NOT NULL,                             -- Days, months, years
  profit_payment_frequency  VARCHAR(30) NOT NULL,                             -- On maturity, monthly, quarterly
  expected_maturity_amount  NUMERIC(19,4) NOT NULL,                           -- Expected maturity value
  closing_maturity_amount   NUMERIC(19,6) NOT NULL,                            -- Expected maturity value
  status                    VARCHAR(20) NOT NULL,                             -- Pending, active, inactive, matured, closed, stopped
  created_by                UUID NOT NULL,
  updated_by                UUID NOT NULL,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),               -- Creation time
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()                -- Last update
);

COMMIT;
