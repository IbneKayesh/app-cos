-- 2.7 journal_lines
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS b_journal_lines (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Journal line ID
  society_id        UUID NOT NULL,                                             -- Society
  branch_id         UUID NOT NULL,                                             -- Branch
  journal_entry_id  UUID NOT NULL,                                             -- Journal header
  account_id        UUID NOT NULL,                                             -- Chart of account
  party_id          UUID NOT NULL,                                             -- Related party
  description       TEXT NOT NULL,                                             -- Line description
  debit             NUMERIC(19,4) NOT NULL,                                    -- Debit amount
  credit            NUMERIC(19,4) NOT NULL,                                    -- Credit amount
  line_no           INTEGER NOT NULL                                          -- Line sequence
  status            VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by        UUID NOT NULL,
  updated_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
