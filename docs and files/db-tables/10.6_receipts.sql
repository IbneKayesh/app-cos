-- 10.6 receipts
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS receipts (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Receipt ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  receipt_no         VARCHAR(50) NOT NULL,                                     -- Unique receipt number
  transaction_id     UUID NOT NULL,                                            -- Related transaction
  member_id          UUID,                                                     -- Member
  issued_date        TIMESTAMPTZ NOT NULL,                                     -- Issue time
  amount             NUMERIC(19,4) NOT NULL,                                   -- Receipt amount
  payment_method_id  UUID NOT NULL,                                            -- Payment method
  issued_by          UUID NOT NULL,                                            -- Issuing user
  receipt_type       VARCHAR(30) NOT NULL,                                     -- Deposit, loan, withdrawal, expense
  print_count        INTEGER NOT NULL,                                         -- Print count
  status             VARCHAR(30) NOT NULL                                     -- Issued, cancelled
);

COMMIT;
