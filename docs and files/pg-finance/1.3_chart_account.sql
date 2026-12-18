BEGIN;

CREATE TABLE IF NOT EXISTS a_chart_account (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),         -- Unique ID
    chart_account_no        VARCHAR(50) NOT NULL,                               -- chart account no
    chart_account_name      VARCHAR(50) NOT NULL,                               -- chart account name
    account_type            VARCHAR(50) NOT NULL,                               -- account type
    normal_balance          VARCHAR(50) NOT NULL,                               -- normal balance
    status                  VARCHAR(20) NOT NULL,                               -- Active, Inactive, Stopped
    created_by              UUID NOT NULL,                                      -- created by
    updated_by              UUID NOT NULL,                                      -- updated by     
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),                 -- Creation time
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()                  -- Last update
);

COMMIT;