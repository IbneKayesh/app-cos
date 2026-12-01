-- 5.1 product_types
-- Group 5
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS product_types (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Product ID
  society_id        UUID NOT NULL,                                             -- Society
  code              VARCHAR(30) NOT NULL,                                      -- Product code
  name_en           VARCHAR(150) NOT NULL,                                     -- Product name
  name_bn           VARCHAR(150) NOT NULL,                                     -- Bangla name
  product_category  VARCHAR(30) NOT NULL,                                      -- SAVINGS, DPS, FDR, LOAN
  description       TEXT NOT NULL,                                             -- Product description
  is_active         BOOLEAN NOT NULL                                          -- Active status
);

COMMIT;
