-- 4.2 member_documents
-- Group 4
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS member_documents (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),                 -- Document ID
  society_id       UUID NOT NULL,                                              -- Society
  member_id        UUID NOT NULL,                                              -- Member
  document_type    VARCHAR(50) NOT NULL,                                       -- NID, photo, signature, other
  document_number  VARCHAR(100) NOT NULL,                                      -- Document number
  file_name        VARCHAR(255) NOT NULL,                                      -- File name
  file_path        TEXT NOT NULL,                                              -- Storage path
  expiry_date      DATE,                                                       -- Expiry date
  uploaded_at      TIMESTAMPTZ NOT NULL                                       -- Upload date
);

COMMIT;
