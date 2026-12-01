-- 19.1 notifications
-- Group 19
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS notifications (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Notification ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID,                                                     -- Branch
  user_id            UUID NOT NULL,                                            -- Recipient
  title              VARCHAR(200) NOT NULL,                                    -- English title
  title_bn           VARCHAR(200) NOT NULL,                                    -- Bangla title
  message            TEXT NOT NULL,                                            -- English message
  message_bn         TEXT NOT NULL,                                            -- Bangla message
  notification_type  VARCHAR(50) NOT NULL,                                     -- Loan, payment, approval, reminder
  reference_type     VARCHAR(50) NOT NULL,                                     -- Related module
  reference_id       UUID,                                                     -- Related record
  is_read            BOOLEAN NOT NULL,                                         -- Read status
  read_at            TIMESTAMPTZ,                                              -- Read time
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()                       -- Creation time
);

COMMIT;
