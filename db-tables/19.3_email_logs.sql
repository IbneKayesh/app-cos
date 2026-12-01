-- 19.3 email_logs
-- Group 19
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS email_logs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- Email ID
  society_id     UUID NOT NULL,                                                -- Society
  recipient      VARCHAR(200) NOT NULL,                                        -- Email address
  subject        VARCHAR(255) NOT NULL,                                        -- Subject
  message        TEXT NOT NULL,                                                -- Email content
  status         VARCHAR(30) NOT NULL,                                         -- Pending, sent, failed
  sent_at        TIMESTAMPTZ,                                                  -- Sending time
  error_message  TEXT NOT NULL                                                -- Error details
);

COMMIT;
