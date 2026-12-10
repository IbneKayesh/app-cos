-- 15.7 profit_payments
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS profit_payments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Payment ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  profit_allocation_id  UUID NOT NULL,                                         -- Allocation
  member_id             UUID NOT NULL,                                         -- Member
  payment_date          DATE NOT NULL,                                         -- Payment date
  amount                NUMERIC(19,4) NOT NULL,                                -- Paid amount
  payment_method_id     UUID NOT NULL,                                         -- Payment method
  transaction_id        UUID NOT NULL,                                         -- Transaction
  journal_entry_id      UUID NOT NULL,                                         -- Journal
  receipt_id            UUID                                                  -- Receipt
);

COMMIT;
