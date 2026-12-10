-- 7.3 dps_maturity_calculations
-- Group 7
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS dps_maturity_calculations (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Maturity calculation ID
  society_id         UUID NOT NULL,                                            -- Society
  dps_account_id     UUID NOT NULL,                                            -- DPS account
  principal_amount   NUMERIC(19,4) NOT NULL,                                   -- Total deposits
  calculated_profit  NUMERIC(19,4) NOT NULL,                                   -- Calculated profit
  deductions         NUMERIC(19,4) NOT NULL,                                   -- Applicable deductions
  maturity_amount    NUMERIC(19,4) NOT NULL,                                   -- Final payable amount
  calculated_at      TIMESTAMPTZ NOT NULL,                                     -- Calculation time
  approved_by        UUID,                                                     -- Approver
  status             VARCHAR(30) NOT NULL                                     -- Draft, approved, paid
);

COMMIT;
