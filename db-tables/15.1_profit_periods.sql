-- 15.1 profit_periods
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS profit_periods (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Profit period ID
  society_id             UUID NOT NULL,                                        -- Society
  financial_year_id      UUID NOT NULL,                                        -- Financial year
  start_date             DATE NOT NULL,                                        -- Period start
  end_date               DATE NOT NULL,                                        -- Period end
  total_income           NUMERIC(19,4) NOT NULL,                               -- Total income
  total_expenses         NUMERIC(19,4) NOT NULL,                               -- Total expenses
  net_surplus            NUMERIC(19,4) NOT NULL,                               -- Net surplus
  distributable_surplus  NUMERIC(19,4) NOT NULL,                               -- Approved distributable amount
  status                 VARCHAR(30) NOT NULL                                 -- Draft, calculated, approved, distributed
);

COMMIT;
