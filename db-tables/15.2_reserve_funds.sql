-- 15.2 reserve_funds
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS reserve_funds (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Reserve fund ID
  society_id             UUID NOT NULL,                                        -- Society
  fund_code              VARCHAR(30) NOT NULL,                                 -- Fund code
  name_en                VARCHAR(150) NOT NULL,                                -- Fund name
  name_bn                VARCHAR(150) NOT NULL,                                -- Bangla fund name
  account_id             UUID NOT NULL,                                        -- Linked ledger
  allocation_percentage  NUMERIC(5,2) NOT NULL,                                -- Allocation percentage
  is_mandatory           BOOLEAN NOT NULL,                                     -- Mandatory reserve
  is_active              BOOLEAN NOT NULL                                     -- Active status
);

COMMIT;
