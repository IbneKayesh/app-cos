-- 12.5 journal_lines
-- Group 12
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS journal_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Journal line ID
  society_id        UUID NOT NULL,                                             -- Society
  branch_id         UUID NOT NULL,                                             -- Branch
  journal_entry_id  UUID NOT NULL,                                             -- Journal header
  account_id        UUID NOT NULL,                                             -- Chart of account
  member_id         UUID,                                                      -- Related member
  description       TEXT NOT NULL,                                             -- Line description
  debit             NUMERIC(19,4) NOT NULL,                                    -- Debit amount
  credit            NUMERIC(19,4) NOT NULL,                                    -- Credit amount
  line_no           INTEGER NOT NULL                                          -- Line sequence
);

COMMIT;
