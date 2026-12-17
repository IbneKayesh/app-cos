-- 3.1 expense_cat_branch
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_expense_cat_branch (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Expense category branch mapping ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  category_id           UUID NOT NULL,                                         -- Expense category (b_expense_categories)
  chart_of_accounts_id  UUID NOT NULL,                                         -- Chart of accounts
  party_id              UUID,                                                  -- Sub-ledger party (c_parties, nullable)
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                     -- Last update
);

COMMIT;
