-- 12.3 financial_years
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS financial_years (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),                      -- Financial year ID
  society_id  UUID NOT NULL,                                                   -- Society
  year_name   VARCHAR(30) NOT NULL,                                            -- Financial year label
  start_date  DATE NOT NULL,                                                   -- Start date
  end_date    DATE NOT NULL,                                                   -- End date
  is_current  BOOLEAN NOT NULL,                                                -- Current year
  status      VARCHAR(30) NOT NULL                                            -- Open, closed
);

COMMIT;
