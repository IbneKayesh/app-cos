-- 13.2 expenses
-- Group 13
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS expenses (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),               -- Expense ID
  society_id         UUID NOT NULL,                                            -- Society
  branch_id          UUID NOT NULL,                                            -- Branch
  expense_no         VARCHAR(50) NOT NULL,                                     -- Expense voucher
  category_id        UUID NOT NULL,                                            -- Expense category
  expense_date       DATE NOT NULL,                                            -- Expense date
  payee_name         VARCHAR(200) NOT NULL,                                    -- Paid to
  description        TEXT NOT NULL,                                            -- Expense description
  amount             NUMERIC(19,4) NOT NULL,                                   -- Expense amount
  payment_method_id  UUID NOT NULL,                                            -- Payment method
  bank_account_id    UUID,                                                     -- Bank account
  journal_entry_id   UUID,                                                     -- Journal entry
  receipt_path       TEXT NOT NULL,                                            -- Supporting receipt
  status             VARCHAR(30) NOT NULL,                                     -- Pending, approved, paid
  created_by         UUID NOT NULL,                                            -- Creator
  approved_by        UUID,                                                     -- Approver
  paid_at            TIMESTAMPTZ                                              -- Payment date
);

COMMIT;
