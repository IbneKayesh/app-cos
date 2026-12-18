-- 1.3 products
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS b_products (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Product ID
  society_id              UUID NOT NULL,                                             -- Society
  chart_of_accounts_id    UUID NOT NULL,                                             -- chart of accounts
  product_code            VARCHAR(30) NOT NULL,                                      -- Product code
  name_en                 VARCHAR(150) NOT NULL,                                     -- Product name
  name_bn                 VARCHAR(150),                                     -- Bangla name
  product_category        VARCHAR(30),                                      -- SAVINGS, DPS, FDR, LOAN
  description             TEXT,                                             -- Product description
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;