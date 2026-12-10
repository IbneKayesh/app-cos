-- 17.1 documents
-- Group 17
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS documents (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Document ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID,                                                     -- Branch
  document_category  VARCHAR(50) NOT NULL,                                     -- Member, loan, employee, accounting
  reference_type     VARCHAR(50) NOT NULL,                                     -- Related table
  reference_id       UUID NOT NULL,                                            -- Related record
  document_title     VARCHAR(200) NOT NULL,                                    -- Document title
  document_title_bn  VARCHAR(200) NOT NULL,                                    -- Bangla title
  file_name          VARCHAR(255) NOT NULL,                                    -- Original file name
  file_path          TEXT NOT NULL,                                            -- Private storage location
  mime_type          VARCHAR(100) NOT NULL,                                    -- File format
  file_size          BIGINT NOT NULL,                                          -- File size in bytes
  uploaded_by        UUID NOT NULL,                                            -- Uploading user
  uploaded_at        TIMESTAMPTZ NOT NULL                                     -- Upload time
);

COMMIT;
