BEGIN;

CREATE TABLE IF NOT EXISTS a_member (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),         -- Unique ID
    member_no               VARCHAR(50) NOT NULL,                               -- member no
    member_name             VARCHAR(50) NOT NULL,                               -- member name
    status                  VARCHAR(20) NOT NULL,                               -- Active, Inactive, Stopped
    created_by              UUID NOT NULL,                                      -- created by
    updated_by              UUID NOT NULL,                                      -- updated by     
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),                 -- Creation time
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()                  -- Last update
);

COMMIT;