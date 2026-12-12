-- 3.1.1 employee_accounts
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_employee_accounts (
  id                            UUID PRIMARY KEY DEFAULT gen_random_uuid(),    -- Savings record ID
  society_id                    UUID NOT NULL,                                 -- Society
  branch_id                     UUID NOT NULL,                                 -- Branch
  member_id                     UUID NOT NULL,                                -- Owning member (c_members)
  product_id                    UUID NOT NULL,                                -- Financial product
  chart_of_accounts_id          UUID,                                         -- chart of accounts
  sub_ledger_id                 UUID,                                         -- Sub-ledger party (b_parties, update later)
  employee_account_no         VARCHAR(50) NOT NULL,                             -- Unique savings account number
  opening_date       DATE NOT NULL,                                            -- Opening date
  closing_date       DATE,                                                     -- Closing date
  status             VARCHAR(20) NOT NULL,                                     -- Pending, active, inactive, closed, blocked, stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
