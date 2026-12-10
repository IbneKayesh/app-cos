-- 2.4 accounting_periods
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS b_accounting_periods (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Period ID
  society_id         UUID NOT NULL,                                            -- Society
  financial_year_id  UUID NOT NULL,                                            -- Financial year
  period_name        VARCHAR(100) NOT NULL,                                    -- Month/period
  start_date         DATE NOT NULL,                                            -- Period start
  end_date           DATE NOT NULL,                                            -- Period end
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()    
);

COMMIT;
