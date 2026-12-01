-- 3.4 employee_documents
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS employee_documents (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- Document ID
  society_id     UUID NOT NULL,                                                -- Society
  employee_id    UUID NOT NULL,                                                -- Employee
  document_type  VARCHAR(50) NOT NULL,                                         -- NID, contract, certificate
  file_name      VARCHAR(255) NOT NULL,                                        -- Original file name
  file_path      TEXT NOT NULL,                                                -- Private storage path
  uploaded_at    TIMESTAMPTZ NOT NULL                                         -- Upload time
);

COMMIT;
