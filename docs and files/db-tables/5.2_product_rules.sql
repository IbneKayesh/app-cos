-- 5.2 product_rules
-- Group 5
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS product_rules (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- Rule ID
  society_id          UUID NOT NULL,                                           -- Society
  product_type_id     UUID NOT NULL,                                           -- Product
  rule_name           VARCHAR(150) NOT NULL,                                   -- Rule name
  calculation_method  VARCHAR(50) NOT NULL,                                    -- Flat, reducing, compound, simple
  rate                NUMERIC(9,6) NOT NULL,                                   -- Interest/profit rate
  frequency           VARCHAR(30) NOT NULL,                                    -- Daily, weekly, monthly, half-yearly, yearly
  minimum_amount      NUMERIC(19,4) NOT NULL,                                  -- Minimum amount
  maximum_amount      NUMERIC(19,4) NOT NULL,                                  -- Maximum amount
  minimum_duration    INTEGER NOT NULL,                                        -- Minimum duration
  maximum_duration    INTEGER NOT NULL,                                        -- Maximum duration
  grace_period_days   INTEGER NOT NULL,                                        -- Grace period
  effective_from      DATE NOT NULL,                                           -- Effective date
  effective_to        DATE,                                                    -- Expiry date
  configuration       JSONB NOT NULL,                                          -- Additional calculation settings
  status              VARCHAR(30) NOT NULL                                    -- Active/inactive
);

COMMIT;
