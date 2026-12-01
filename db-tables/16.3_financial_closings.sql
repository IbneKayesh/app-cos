-- 16.3 financial_closings
-- Group 16
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS financial_closings (
  id                            UUID PRIMARY KEY DEFAULT gen_random_uuid(),    -- Closing ID
  society_id                    UUID NOT NULL,                                 -- Society
  financial_year_id             UUID NOT NULL,                                 -- Financial year
  closing_date                  DATE NOT NULL,                                 -- Closing date
  closing_journal_id            UUID,                                          -- Closing journal
  retained_earnings_account_id  UUID NOT NULL,                                 -- Retained earnings ledger
  total_income                  NUMERIC(19,4) NOT NULL,                        -- Total income
  total_expenses                NUMERIC(19,4) NOT NULL,                        -- Total expenses
  net_surplus                   NUMERIC(19,4) NOT NULL,                        -- Net surplus
  closed_by                     UUID NOT NULL,                                 -- User
  closed_at                     TIMESTAMPTZ NOT NULL,                          -- Closing time
  status                        VARCHAR(30) NOT NULL                          -- Pending, completed
);

COMMIT;
