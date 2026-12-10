-- 3.2 member_accounts
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_member_accounts (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Account ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Account opening branch
  member_id          UUID NOT NULL,                                            -- Account holder
  product_id         UUID NOT NULL,                                            -- Financial product
  account_no         VARCHAR(50) NOT NULL,                                     -- Unique account number
  account_name       VARCHAR(150) NOT NULL,                                    -- Account name
  opening_date       DATE NOT NULL,                                            -- Opening date
  closing_date       DATE,                                                     -- Closing date
  ledger_account_id  UUID,                                                     -- Linked accounting ledger
  status             VARCHAR(20) NOT NULL,                                     -- Pending, active, inactive, closed, blocked, stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
