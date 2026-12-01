-- 2.1 users
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS users (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),             -- User ID
  name                 VARCHAR(200) NOT NULL,                                  -- Full name
  email                VARCHAR(150) NOT NULL UNIQUE,                           -- Login email
  phone                VARCHAR(20) NOT NULL,                                   -- Mobile number
  password_hash        TEXT NOT NULL,                                          -- Hashed password
  profile_photo        TEXT NOT NULL,                                          -- Profile image
  preferred_language   VARCHAR(5) NOT NULL,                                    -- en or bn
  is_active            BOOLEAN NOT NULL,                                       -- Account status
  last_login_at        TIMESTAMPTZ NOT NULL,                                   -- Last login
  password_changed_at  TIMESTAMPTZ NOT NULL,                                   -- Password change time
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),                     -- Creation time
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()                     -- Update time
);

COMMIT;
