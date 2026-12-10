-- 2.6 journal_entries
-- Group 2
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS b_journal_entries (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Journal ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  financial_year_id     UUID NOT NULL,                                         -- Financial year
  accounting_period_id  UUID NOT NULL,                                         -- Accounting period
  journal_no            VARCHAR(50) NOT NULL,                                  -- Voucher number
  journal_date          DATE NOT NULL,                                         -- Journal date
  journal_type          VARCHAR(30) NOT NULL,                                  -- Receipt, payment, journal, contra
  source_type           VARCHAR(50) NOT NULL,                                  -- Source module
  source_id             UUID,                                                  -- Source record
  narration             TEXT NOT NULL,                                         -- Description
  total_debit           NUMERIC(19,4) NOT NULL,                                -- Debit total
  total_credit          NUMERIC(19,4) NOT NULL,                                -- Credit total
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                 -- Creation time
  approved_by           UUID NOT NULL,
  approved_at           TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Approved time
);

COMMIT;
