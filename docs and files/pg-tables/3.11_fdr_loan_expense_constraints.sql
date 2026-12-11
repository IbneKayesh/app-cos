-- 3.11 fdr / loan / expense constraints
-- Foreign keys, composite uniques and indexes for the tables added in
-- 2.8, 2.9, 3.7, 3.8, 3.9 and 3.10.

BEGIN;

-- ---------------------------------------------------------------------------
-- Parties as sub-ledgers
-- ---------------------------------------------------------------------------

ALTER TABLE b_parties
  ADD CONSTRAINT fk_parties_account
  FOREIGN KEY (account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

CREATE INDEX idx_parties_account ON b_parties (account_id);

ALTER TABLE c_savings_accounts
  ADD CONSTRAINT fk_savings_party
  FOREIGN KEY (party_id) REFERENCES b_parties (id) ON DELETE RESTRICT;

ALTER TABLE c_dps_accounts
  ADD CONSTRAINT fk_dps_party
  FOREIGN KEY (party_id) REFERENCES b_parties (id) ON DELETE RESTRICT;

-- ---------------------------------------------------------------------------
-- Expense categories
-- ---------------------------------------------------------------------------

ALTER TABLE b_expense_categories
  ADD CONSTRAINT fk_expense_categories_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_expense_categories
  ADD CONSTRAINT fk_expense_categories_account
  FOREIGN KEY (account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE b_expense_categories
  ADD CONSTRAINT fk_expense_categories_party
  FOREIGN KEY (party_id) REFERENCES b_parties (id) ON DELETE RESTRICT;

ALTER TABLE b_expense_categories
  ADD CONSTRAINT uq_expense_categories_code UNIQUE (society_id, code);

CREATE INDEX idx_expense_categories_account ON b_expense_categories (account_id);

-- ---------------------------------------------------------------------------
-- FDR accounts
-- ---------------------------------------------------------------------------

ALTER TABLE c_fdr_accounts
  ADD CONSTRAINT fk_fdr_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_fdr_accounts
  ADD CONSTRAINT fk_fdr_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE c_fdr_accounts
  ADD CONSTRAINT fk_fdr_member_account
  FOREIGN KEY (member_account_id) REFERENCES c_member_accounts (id) ON DELETE CASCADE;

ALTER TABLE c_fdr_accounts
  ADD CONSTRAINT fk_fdr_party
  FOREIGN KEY (party_id) REFERENCES b_parties (id) ON DELETE RESTRICT;

ALTER TABLE c_fdr_accounts
  ADD CONSTRAINT fk_fdr_ledger
  FOREIGN KEY (ledger_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE c_fdr_accounts
  ADD CONSTRAINT uq_fdr_no UNIQUE (society_id, fdr_no);

CREATE INDEX idx_fdr_member_account ON c_fdr_accounts (member_account_id);
CREATE INDEX idx_fdr_maturity ON c_fdr_accounts (maturity_date);
CREATE INDEX idx_fdr_status ON c_fdr_accounts (society_id, status);

-- ---------------------------------------------------------------------------
-- Loans
-- ---------------------------------------------------------------------------

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_member_account
  FOREIGN KEY (member_account_id) REFERENCES c_member_accounts (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_party
  FOREIGN KEY (party_id) REFERENCES b_parties (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_ledger
  FOREIGN KEY (ledger_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_income
  FOREIGN KEY (income_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT fk_loans_penalty_account
  FOREIGN KEY (penalty_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE c_loans
  ADD CONSTRAINT uq_loans_no UNIQUE (society_id, loan_no);

CREATE INDEX idx_loans_member_account ON c_loans (member_account_id);
CREATE INDEX idx_loans_status ON c_loans (society_id, status);
CREATE INDEX idx_loans_disbursement ON c_loans (disbursement_date);

-- ---------------------------------------------------------------------------
-- Loan schedules
-- ---------------------------------------------------------------------------

ALTER TABLE c_loan_schedules
  ADD CONSTRAINT fk_loan_schedules_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_loan_schedules
  ADD CONSTRAINT fk_loan_schedules_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE c_loan_schedules
  ADD CONSTRAINT fk_loan_schedules_loan
  FOREIGN KEY (loan_id) REFERENCES c_loans (id) ON DELETE CASCADE;

ALTER TABLE c_loan_schedules
  ADD CONSTRAINT uq_loan_schedules_installment UNIQUE (loan_id, installment_no);

CREATE INDEX idx_loan_schedules_due ON c_loan_schedules (due_date);
CREATE INDEX idx_loan_schedules_status ON c_loan_schedules (status);

-- ---------------------------------------------------------------------------
-- Loan penalties
-- ---------------------------------------------------------------------------

ALTER TABLE c_loan_penalties
  ADD CONSTRAINT fk_loan_penalties_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_loan_penalties
  ADD CONSTRAINT fk_loan_penalties_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE c_loan_penalties
  ADD CONSTRAINT fk_loan_penalties_loan
  FOREIGN KEY (loan_id) REFERENCES c_loans (id) ON DELETE CASCADE;

ALTER TABLE c_loan_penalties
  ADD CONSTRAINT fk_loan_penalties_entry
  FOREIGN KEY (journal_entry_id) REFERENCES b_journal_entries (id) ON DELETE SET NULL;

CREATE INDEX idx_loan_penalties_loan ON c_loan_penalties (loan_id);

COMMIT;
