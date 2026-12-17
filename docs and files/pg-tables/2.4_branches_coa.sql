-- 1.5_branches_coa
-- Group 1
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS b_branches_coa (
  id                           UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Ledger account ID
  branch_id                    UUID NOT NULL,                                            -- Branch-specific ledger, if applicable
  chart_of_accounts_id         UUID NOT NULL,                                  -- Chart of account
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()    
);

COMMIT;