-- 15.4 profit_calculations
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS profit_calculations (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),         -- Calculation ID
  society_id               UUID NOT NULL,                                      -- Society
  profit_period_id         UUID NOT NULL,                                      -- Period
  calculation_method       VARCHAR(50) NOT NULL,                               -- Share-based, savings-based, manual, formula
  total_eligible_members   INTEGER NOT NULL,                                   -- Member count
  total_eligible_balance   NUMERIC(19,4) NOT NULL,                             -- Eligible balance
  total_calculated_profit  NUMERIC(19,4) NOT NULL,                             -- Calculated profit
  formula_config           JSONB NOT NULL,                                     -- Calculation configuration
  calculated_by            UUID NOT NULL,                                      -- User
  calculated_at            TIMESTAMPTZ NOT NULL,                               -- Calculation date
  status                   VARCHAR(30) NOT NULL                               -- Draft, approved
);

COMMIT;
