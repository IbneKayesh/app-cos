-- 19.4 number_sequences
-- Group 19
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS number_sequences (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Sequence ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID,                                                     -- Branch
  document_type      VARCHAR(50) NOT NULL,                                     -- Receipt, voucher, member, loan
  prefix             VARCHAR(30) NOT NULL,                                     -- Number prefix
  current_number     BIGINT NOT NULL,                                          -- Current sequence
  padding_length     SMALLINT NOT NULL,                                        -- Number padding
  financial_year_id  UUID,                                                     -- Financial year
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()                       -- Update time
);

COMMIT;
