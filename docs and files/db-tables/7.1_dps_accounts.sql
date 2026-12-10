-- 7.1 dps_accounts
-- Group 7
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS dps_accounts (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),        -- DPS ID
  society_id                UUID NOT NULL,                                     -- Society
  branch_id                 UUID NOT NULL,                                     -- Branch
  member_account_id         UUID NOT NULL UNIQUE,                              -- Main account
  installment_amount        NUMERIC(19,4) NOT NULL,                            -- Installment amount
  frequency                 VARCHAR(30) NOT NULL,                              -- Daily, weekly, monthly, half-yearly, yearly
  start_date                DATE NOT NULL,                                     -- Starting date
  maturity_date             DATE NOT NULL,                                     -- Maturity date
  duration                  INTEGER NOT NULL,                                  -- Total duration
  duration_unit             VARCHAR(20) NOT NULL,                              -- Days, months, years
  total_installments        INTEGER NOT NULL,                                  -- Expected installments
  profit_rate               NUMERIC(9,6) NOT NULL,                             -- Profit rate
  calculation_method        VARCHAR(50) NOT NULL,                              -- DPS calculation method
  expected_maturity_amount  NUMERIC(19,4) NOT NULL,                            -- Expected maturity value
  status                    VARCHAR(30) NOT NULL                              -- Active, matured, closed, defaulted
);

COMMIT;
