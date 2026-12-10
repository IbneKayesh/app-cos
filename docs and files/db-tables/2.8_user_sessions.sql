-- 2.8 user_sessions
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS user_sessions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- Session ID
  user_id             UUID NOT NULL,                                           -- User
  refresh_token_hash  TEXT NOT NULL,                                           -- Hashed refresh token
  ip_address          INET NOT NULL,                                           -- Login IP
  user_agent          TEXT NOT NULL,                                           -- Browser/device
  expires_at          TIMESTAMPTZ NOT NULL,                                    -- Expiry
  revoked_at          TIMESTAMPTZ,                                             -- Revocation time
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()                      -- Creation time
);

COMMIT;
