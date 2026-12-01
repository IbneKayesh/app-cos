-- 13.5 income_entries
-- Group 13
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS income_entries (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Income ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  income_no          VARCHAR(50) NOT NULL,                                     -- Income reference
  category_id        UUID NOT NULL,                                            -- Income category
  income_date        DATE NOT NULL,                                            -- Income date
  received_from      VARCHAR(200) NOT NULL,                                    -- Income source
  description        TEXT NOT NULL,                                            -- Description
  amount             NUMERIC(19,4) NOT NULL,                                   -- Income amount
  payment_method_id  UUID NOT NULL,                                            -- Payment method
  journal_entry_id   UUID,                                                     -- Journal entry
  status             VARCHAR(30) NOT NULL,                                     -- Pending, approved, received
  created_by         UUID NOT NULL                                            -- Creator
);

COMMIT;
