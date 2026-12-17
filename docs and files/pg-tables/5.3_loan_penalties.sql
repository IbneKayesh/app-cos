-- 3.8 loan_penalties
-- Late-payment charges raised against a loan account. Each penalty may post to
-- the ledger through its own journal voucher (journal_entry_id) and is paid
-- down separately from the regular installment.

BEGIN;

CREATE TABLE IF NOT EXISTS c_loan_penalties (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Penalty ID
  society_id        UUID NOT NULL,                                             -- Society
  branch_id         UUID NOT NULL,                                             -- Branch
  loan_account_id   UUID NOT NULL,                                             -- Loan the penalty belongs to
  journal_entry_id  UUID,                                                      -- Posting voucher, if raised
  penalty_date      DATE NOT NULL,                                             -- Date penalty was charged
  amount            NUMERIC(19,4) NOT NULL,                                    -- Penalty charged
  paid_amount       NUMERIC(19,4) NOT NULL DEFAULT 0,                          -- Penalty recovered
  reason            TEXT,                                                      -- Why the penalty was charged
  status            VARCHAR(20) NOT NULL,                                      -- Pending, partial, paid, waived
  created_by        UUID NOT NULL,
  updated_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),                        -- Creation time
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Last update
);

COMMIT;
