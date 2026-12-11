-- 3.8 loans
-- Group 3
-- Loan lifecycle: Applied -> Approved -> Active (disbursed) -> Closed.
-- Payments post against the receivable ledger and the profit income ledger.

BEGIN;

CREATE TABLE IF NOT EXISTS c_loans (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Loan ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  member_account_id     UUID NOT NULL,                                         -- Borrowing member account
  party_id              UUID NOT NULL,                                         -- Sub-ledger party
  ledger_account_id     UUID NOT NULL,                                         -- Loan receivable ledger
  income_account_id     UUID NOT NULL,                                         -- Profit income ledger
  penalty_account_id    UUID NOT NULL,                                         -- Penalty income ledger
  loan_no               VARCHAR(50) NOT NULL,                                  -- Loan number
  purpose               TEXT,                                                  -- Loan purpose
  principal_amount      NUMERIC(19,4) NOT NULL,                                -- Approved principal
  profit_rate           NUMERIC(9,6) NOT NULL,                                 -- Annual profit rate
  calculation_method    VARCHAR(50) NOT NULL,                                  -- Profit calculation method
  application_date      DATE NOT NULL,                                         -- Application date
  approval_date         DATE,                                                  -- Approval date
  disbursement_date     DATE,                                                  -- Disbursement date
  duration              INTEGER NOT NULL,                                      -- Total duration
  duration_unit         VARCHAR(20) NOT NULL,                                  -- Days, months, years
  total_installments    INTEGER NOT NULL,                                      -- Number of installments
  outstanding_principal NUMERIC(19,4) NOT NULL DEFAULT 0,                      -- Principal still owed
  status                VARCHAR(20) NOT NULL,                                  -- Applied, Approved, Active, Closed, Rejected, Defaulted
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                     -- Last update
);

COMMIT;
