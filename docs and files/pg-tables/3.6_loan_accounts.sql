-- 3.8 loan_accounts
-- Group 3
-- Loan lifecycle: Applied -> Approved -> Active (disbursed) -> Closed.
-- Payments post against the receivable ledger and the profit income ledger.

BEGIN;

CREATE TABLE IF NOT EXISTS c_loan_accounts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Loan ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  member_id                 UUID NOT NULL,                                    -- Owning member (b_members)
  product_id                UUID NOT NULL,                                -- Financial product
  chart_of_accounts_id      UUID,                                         -- chart of accounts ledger
  sub_ledger_id             UUID,                                         -- Sub-ledger party (c_parties, update later)
  savings_id                UUID,                                 -- Linked savings account
  loan_account_no                VARCHAR(50) NOT NULL,                                     -- Unique account number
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
