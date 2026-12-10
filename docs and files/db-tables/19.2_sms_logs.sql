-- 19.2 sms_logs
-- Group 19
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS sms_logs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- SMS ID
  society_id          UUID NOT NULL,                                           -- Society
  member_id           UUID,                                                    -- Member
  phone               VARCHAR(20) NOT NULL,                                    -- Receiver
  message             TEXT NOT NULL,                                           -- SMS content
  provider            VARCHAR(100) NOT NULL,                                   -- SMS provider
  provider_reference  VARCHAR(150) NOT NULL,                                   -- Provider reference
  status              VARCHAR(30) NOT NULL,                                    -- Pending, sent, failed
  sent_at             TIMESTAMPTZ,                                             -- Sending time
  error_message       TEXT NOT NULL                                           -- Error details
);

COMMIT;
