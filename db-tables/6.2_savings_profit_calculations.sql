-- 6.2 savings_profit_calculations
-- Group 6
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS savings_profit_calculations (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),        -- Calculation ID
  society_id                UUID NOT NULL,                                     -- Society
  savings_account_id        UUID NOT NULL,                                     -- Savings account
  calculation_period_start  DATE NOT NULL,                                     -- Start date
  calculation_period_end    DATE NOT NULL,                                     -- End date
  eligible_balance          NUMERIC(19,4) NOT NULL,                            -- Eligible balance
  applicable_rate           NUMERIC(9,6) NOT NULL,                             -- Rate
  calculated_profit         NUMERIC(19,4) NOT NULL,                            -- Calculated profit
  approved_profit           NUMERIC(19,4) NOT NULL,                            -- Approved amount
  journal_entry_id          UUID,                                              -- Accounting journal
  status                    VARCHAR(30) NOT NULL                              -- Draft, approved, posted
);

COMMIT;
