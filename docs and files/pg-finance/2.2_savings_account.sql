BEGIN;

CREATE TABLE IF NOT EXISTS b_savings_account (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),         -- Unique ID
    bank_id                 UUID NOT NULL,                               -- bank id
    member_id               UUID NOT NULL,                               -- member id
    chart_account_id        UUID NOT NULL,                               -- chart account id
    party_ledger_id         UUID,                                        -- sub ledger id (update later)
    account_no              VARCHAR(50) NOT NULL,                               -- chart account id
    account_name            VARCHAR(50) NOT NULL,                               -- chart account id
    opening_date            DATE NOT NULL,                                      -- Opening date
    closing_date            DATE,                                               -- Closing date
    minimum_balance         NUMERIC(19,6) NOT NULL,                             -- Required minimum balance
    status                  VARCHAR(20) NOT NULL,                               -- Active, Inactive, Stopped
    created_by              UUID NOT NULL,                                      -- created by
    updated_by              UUID NOT NULL,                                      -- updated by     
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),                 -- Creation time
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()                  -- Last update
);

COMMIT;