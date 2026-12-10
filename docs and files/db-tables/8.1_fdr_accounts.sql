-- 8.1 fdr_accounts
-- Group 8
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS fdr_accounts (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),        -- FDR ID
  society_id                UUID NOT NULL,                                     -- Society
  branch_id                 UUID NOT NULL,                                     -- Branch
  member_account_id         UUID NOT NULL UNIQUE,                              -- Main account
  principal_amount          NUMERIC(19,4) NOT NULL,                            -- Principal
  profit_rate               NUMERIC(9,6) NOT NULL,                             -- Interest/profit rate
  start_date                DATE NOT NULL,                                     -- Deposit date
  maturity_date             DATE NOT NULL,                                     -- Maturity date
  duration                  INTEGER NOT NULL,                                  -- Duration
  duration_unit             VARCHAR(20) NOT NULL,                              -- Days, months, years
  calculation_method        VARCHAR(50) NOT NULL,                              -- Simple, compound
  compounding_frequency     VARCHAR(30) NOT NULL,                              -- Monthly, quarterly, yearly
  payout_frequency          VARCHAR(30) NOT NULL,                              -- At maturity or periodic
  expected_maturity_amount  NUMERIC(19,4) NOT NULL,                            -- Expected amount
  auto_renew                BOOLEAN NOT NULL,                                  -- Automatic renewal
  status                    VARCHAR(30) NOT NULL                              -- Active, matured, renewed, closed
);

COMMIT;
