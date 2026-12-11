-- 3.9 loan_schedules
-- Group 3
-- Installment plan generated when a loan is disbursed.

BEGIN;

CREATE TABLE IF NOT EXISTS c_loan_schedules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Schedule ID
  society_id      UUID NOT NULL,                                               -- Society
  branch_id       UUID NOT NULL,                                               -- Branch
  loan_id         UUID NOT NULL,                                               -- Loan
  installment_no  INTEGER NOT NULL,                                            -- Installment number
  due_date        DATE NOT NULL,                                               -- Due date
  principal_due   NUMERIC(19,4) NOT NULL,                                      -- Principal due
  profit_due      NUMERIC(19,4) NOT NULL,                                      -- Profit due
  total_due       NUMERIC(19,4) NOT NULL,                                      -- Total due
  principal_paid  NUMERIC(19,4) NOT NULL DEFAULT 0,                            -- Principal paid
  profit_paid     NUMERIC(19,4) NOT NULL DEFAULT 0,                            -- Profit paid
  paid_date       DATE,                                                        -- Last payment date
  status          VARCHAR(20) NOT NULL,                                        -- Pending, partial, paid, overdue
  created_by      UUID NOT NULL,
  updated_by      UUID NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),                          -- Creation time
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()                           -- Last update
);

COMMIT;
