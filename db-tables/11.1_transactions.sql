-- 11.1 transactions
-- Group 11
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS transactions (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Transaction ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  transaction_no     VARCHAR(50) NOT NULL,                                     -- Unique transaction number
  transaction_date   DATE NOT NULL,                                            -- Financial date
  transaction_type   VARCHAR(50) NOT NULL,                                     -- Deposit, withdrawal, payment, receipt, transfer
  reference_type     VARCHAR(50) NOT NULL,                                     -- Related module
  reference_id       UUID,                                                     -- Related record
  member_id          UUID,                                                     -- Member
  payment_method_id  UUID,                                                     -- Payment method
  amount             NUMERIC(19,4) NOT NULL,                                   -- Transaction amount
  narration          TEXT NOT NULL,                                            -- Description
  status             VARCHAR(30) NOT NULL,                                     -- Draft, pending, approved, posted, reversed
  journal_entry_id   UUID,                                                     -- Accounting journal
  created_by         UUID NOT NULL,                                            -- Creator
  approved_by        UUID,                                                     -- Approver
  posted_by          UUID,                                                     -- Posting user
  posted_at          TIMESTAMPTZ,                                              -- Posting time
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()                       -- Creation time
);

COMMIT;
