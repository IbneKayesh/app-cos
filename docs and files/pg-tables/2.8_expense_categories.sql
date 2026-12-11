-- 2.8 expense_categories
-- Group 2
-- Expense categories post to a chart-of-accounts ledger through a sub-ledger
-- party (b_parties), so every category carries both account_id and party_id.

BEGIN;

CREATE TABLE IF NOT EXISTS b_expense_categories (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Expense category ID
  society_id        UUID NOT NULL,                                             -- Society
  account_id        UUID NOT NULL,                                             -- Expense ledger account
  party_id          UUID NOT NULL,                                             -- Sub-ledger party under that ledger
  code              VARCHAR(30) NOT NULL,                                      -- Category code
  name_en           VARCHAR(150) NOT NULL,                                     -- Category name
  description       TEXT,                                                      -- Category description
  status            VARCHAR(20) NOT NULL,                                      -- Active, Inactive, Stopped
  created_by        UUID NOT NULL,
  updated_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),                        -- Creation time
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Last update
);

COMMIT;
