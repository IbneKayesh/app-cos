BEGIN;

CREATE TABLE IF NOT EXISTS b_party_ledger (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Party ID
  chart_account_id      UUID NOT NULL,                                         -- chart of account id  NOT NULL
  account_id            UUID NOT NULL,                                         -- Savings, DPS, FD
  source_type           VARCHAR(50) NOT NULL,                                  -- Source module
  party_name            VARCHAR(50) NOT NULL,                                  -- Party name
  party_date            DATE NOT NULL,                                         -- Party date
  party_address         VARCHAR(100),                                           -- Party address
  current_balance       NUMERIC(19,6) NOT NULL DEFAULT 0,                        -- current balance
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                 -- Creation time
);

COMMIT;