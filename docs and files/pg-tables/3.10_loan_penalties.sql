-- 3.10 loan_penalties
-- Group 3
-- Late-payment penalties charged to a loan and their posting voucher.

BEGIN;

CREATE TABLE IF NOT EXISTS c_loan_penalties (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Penalty ID
  society_id        UUID NOT NULL,                                             -- Society
  branch_id         UUID NOT NULL,                                             -- Branch
  loan_id           UUID NOT NULL,                                             -- Loan
  journal_entry_id  UUID,                                                      -- Posting voucher
  penalty_date      DATE NOT NULL,                                             -- Penalty date
  amount            NUMERIC(19,4) NOT NULL,                                    -- Penalty amount
  paid_amount       NUMERIC(19,4) NOT NULL DEFAULT 0,                          -- Amount settled
  reason            TEXT,                                                      -- Penalty reason
  status            VARCHAR(20) NOT NULL,                                      -- Pending, Paid, Waived
  created_by        UUID NOT NULL,
  updated_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),                        -- Creation time
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Last update
);

COMMIT;
