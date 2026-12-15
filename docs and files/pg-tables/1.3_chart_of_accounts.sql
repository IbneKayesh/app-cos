-- 1.3_chart_of_accounts
-- Group 1
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS a_chart_of_accounts (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Ledger account ID
  society_id         UUID NOT NULL,                                            -- Society
  parent_id          UUID,                                                     -- Parent ledger
  account_code       VARCHAR(30) NOT NULL,                                     -- Ledger code
  name_en            VARCHAR(150) NOT NULL,                                    -- English name
  name_bn            VARCHAR(150),                                             -- Bangla name
  account_type       VARCHAR(30) NOT NULL,                                     -- ASSET, LIABILITY, EQUITY, INCOME, EXPENSE
  normal_balance     VARCHAR(10) NOT NULL,                                     -- DEBIT or CREDIT
  is_group           BOOLEAN NOT NULL,                                         -- Parent/group account
  is_system_account  BOOLEAN NOT NULL,                                         -- System-controlled account
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()    
);

COMMIT;