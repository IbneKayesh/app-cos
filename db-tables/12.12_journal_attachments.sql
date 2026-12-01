-- 12.12 journal_attachments
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS journal_attachments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Attachment ID
  society_id        UUID NOT NULL,                                             -- Society
  journal_entry_id  UUID NOT NULL,                                             -- Journal
  file_name         VARCHAR(255) NOT NULL,                                     -- File name
  file_path         TEXT NOT NULL,                                             -- Document path
  uploaded_by       UUID NOT NULL,                                             -- User
  uploaded_at       TIMESTAMPTZ NOT NULL                                      -- Upload time
);

COMMIT;
