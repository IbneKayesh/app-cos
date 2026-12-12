-- 99_constraints.sql
-- Every foreign key, composite unique and foreign-key index for the schema.
-- Run after all table files.

BEGIN;

-- ---------------------------------------------------------------------------
-- Group 1: societies / branches
-- ---------------------------------------------------------------------------

ALTER TABLE a_branches
  ADD CONSTRAINT fk_branches_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE a_branches
  ADD CONSTRAINT uq_branches_society_code UNIQUE (society_id, branch_code);

CREATE INDEX idx_branches_society ON a_branches (society_id);
CREATE INDEX idx_branches_status ON a_branches (status);

-- ---------------------------------------------------------------------------
-- Group 2: accounting
-- ---------------------------------------------------------------------------

ALTER TABLE b_chart_of_accounts
  ADD CONSTRAINT fk_coa_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_chart_of_accounts
  ADD CONSTRAINT fk_coa_parent
  FOREIGN KEY (parent_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE b_chart_of_accounts
  ADD CONSTRAINT uq_coa_society_code UNIQUE (society_id, account_code);

CREATE INDEX idx_coa_society ON b_chart_of_accounts (society_id);
CREATE INDEX idx_coa_parent ON b_chart_of_accounts (parent_id);
CREATE INDEX idx_coa_type ON b_chart_of_accounts (society_id, account_type);

ALTER TABLE b_branches_coa
  ADD CONSTRAINT fk_branches_coa_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE CASCADE;

ALTER TABLE b_branches_coa
  ADD CONSTRAINT fk_branches_coa_account
  FOREIGN KEY (account_id) REFERENCES b_chart_of_accounts (id) ON DELETE CASCADE;

ALTER TABLE b_branches_coa
  ADD CONSTRAINT uq_branches_coa UNIQUE (branch_id, account_id);

CREATE INDEX idx_branches_coa_account ON b_branches_coa (account_id);

ALTER TABLE b_financial_years
  ADD CONSTRAINT fk_financial_years_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_financial_years
  ADD CONSTRAINT uq_financial_years_name UNIQUE (society_id, year_name);

CREATE INDEX idx_financial_years_society ON b_financial_years (society_id);

ALTER TABLE b_accounting_periods
  ADD CONSTRAINT fk_periods_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_accounting_periods
  ADD CONSTRAINT fk_periods_financial_year
  FOREIGN KEY (financial_year_id) REFERENCES b_financial_years (id) ON DELETE CASCADE;

ALTER TABLE b_accounting_periods
  ADD CONSTRAINT uq_periods_year_name UNIQUE (financial_year_id, period_name);

CREATE INDEX idx_periods_society ON b_accounting_periods (society_id);
CREATE INDEX idx_periods_dates ON b_accounting_periods (start_date, end_date);

ALTER TABLE b_parties
  ADD CONSTRAINT fk_parties_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_parties
  ADD CONSTRAINT fk_parties_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

CREATE INDEX idx_parties_society ON b_parties (society_id);
CREATE INDEX idx_parties_branch ON b_parties (branch_id);
CREATE INDEX idx_parties_source ON b_parties (source_type);

ALTER TABLE b_journal_entries
  ADD CONSTRAINT fk_journals_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_entries
  ADD CONSTRAINT fk_journals_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_entries
  ADD CONSTRAINT fk_journals_financial_year
  FOREIGN KEY (financial_year_id) REFERENCES b_financial_years (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_entries
  ADD CONSTRAINT fk_journals_period
  FOREIGN KEY (accounting_period_id) REFERENCES b_accounting_periods (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_entries
  ADD CONSTRAINT uq_journals_no UNIQUE (society_id, branch_id, journal_no);

CREATE INDEX idx_journals_society ON b_journal_entries (society_id);
CREATE INDEX idx_journals_branch ON b_journal_entries (branch_id);
CREATE INDEX idx_journals_period ON b_journal_entries (accounting_period_id);
CREATE INDEX idx_journals_date ON b_journal_entries (journal_date);
CREATE INDEX idx_journals_source ON b_journal_entries (source_type, source_id);

ALTER TABLE b_journal_lines
  ADD CONSTRAINT fk_journal_lines_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_lines
  ADD CONSTRAINT fk_journal_lines_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_lines
  ADD CONSTRAINT fk_journal_lines_entry
  FOREIGN KEY (journal_entry_id) REFERENCES b_journal_entries (id) ON DELETE CASCADE;

ALTER TABLE b_journal_lines
  ADD CONSTRAINT fk_journal_lines_account
  FOREIGN KEY (account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_lines
  ADD CONSTRAINT fk_journal_lines_party
  FOREIGN KEY (party_id) REFERENCES b_parties (id) ON DELETE RESTRICT;

ALTER TABLE b_journal_lines
  ADD CONSTRAINT uq_journal_lines_no UNIQUE (journal_entry_id, line_no);

CREATE INDEX idx_journal_lines_entry ON b_journal_lines (journal_entry_id);
CREATE INDEX idx_journal_lines_account ON b_journal_lines (account_id);
CREATE INDEX idx_journal_lines_party ON b_journal_lines (party_id);

-- ---------------------------------------------------------------------------
-- Group 3: members, products and accounts
-- ---------------------------------------------------------------------------

ALTER TABLE c_members
  ADD CONSTRAINT fk_members_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_members
  ADD CONSTRAINT fk_members_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE c_members
  ADD CONSTRAINT uq_members_no UNIQUE (society_id, member_no);

CREATE INDEX idx_members_branch ON c_members (branch_id);
CREATE INDEX idx_members_name ON c_members (name_en);
CREATE INDEX idx_members_phone ON c_members (phone);

ALTER TABLE a_products
  ADD CONSTRAINT fk_products_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE a_products
  ADD CONSTRAINT uq_products_code UNIQUE (society_id, product_code);

CREATE INDEX idx_products_category ON a_products (society_id, product_category);

-- ALTER TABLE c_member_accounts
--   ADD CONSTRAINT fk_member_accounts_society
--   FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

-- ALTER TABLE c_member_accounts
--   ADD CONSTRAINT fk_member_accounts_branch
--   FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

-- ALTER TABLE c_member_accounts
--   ADD CONSTRAINT fk_member_accounts_member
--   FOREIGN KEY (member_id) REFERENCES c_members (id) ON DELETE RESTRICT;

-- ALTER TABLE c_member_accounts
--   ADD CONSTRAINT fk_member_accounts_product
--   FOREIGN KEY (product_id) REFERENCES a_products (id) ON DELETE RESTRICT;

-- ALTER TABLE c_member_accounts
--   ADD CONSTRAINT fk_member_accounts_ledger
--   FOREIGN KEY (ledger_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE SET NULL;

-- ALTER TABLE c_member_accounts
--   ADD CONSTRAINT uq_member_accounts_no UNIQUE (society_id, account_no);

-- CREATE INDEX idx_member_accounts_member ON c_member_accounts (member_id);
-- CREATE INDEX idx_member_accounts_product ON c_member_accounts (product_id);

ALTER TABLE c_savings_accounts
  ADD CONSTRAINT fk_savings_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_savings_accounts
  ADD CONSTRAINT fk_savings_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

-- ALTER TABLE c_savings_accounts
--   ADD CONSTRAINT fk_savings_member_account
--   FOREIGN KEY (member_account_id) REFERENCES c_member_accounts (id) ON DELETE CASCADE;

ALTER TABLE c_savings_accounts
  ADD CONSTRAINT fk_savings_ledger
  FOREIGN KEY (ledger_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

CREATE INDEX idx_savings_member_account ON c_savings_accounts (member_account_id);
CREATE INDEX idx_savings_status ON c_savings_accounts (society_id, status);

ALTER TABLE c_dps_accounts
  ADD CONSTRAINT fk_dps_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_dps_accounts
  ADD CONSTRAINT fk_dps_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

-- ALTER TABLE c_dps_accounts
--   ADD CONSTRAINT fk_dps_member_account
--   FOREIGN KEY (member_account_id) REFERENCES c_member_accounts (id) ON DELETE CASCADE;

ALTER TABLE c_dps_accounts
  ADD CONSTRAINT fk_dps_ledger
  FOREIGN KEY (ledger_account_id) REFERENCES b_chart_of_accounts (id) ON DELETE RESTRICT;

CREATE INDEX idx_dps_member_account ON c_dps_accounts (member_account_id);
CREATE INDEX idx_dps_maturity ON c_dps_accounts (maturity_date);

ALTER TABLE c_dps_schedules
  ADD CONSTRAINT fk_dps_schedules_society
  FOREIGN KEY (society_id) REFERENCES a_societies (id) ON DELETE RESTRICT;

ALTER TABLE c_dps_schedules
  ADD CONSTRAINT fk_dps_schedules_branch
  FOREIGN KEY (branch_id) REFERENCES a_branches (id) ON DELETE RESTRICT;

ALTER TABLE c_dps_schedules
  ADD CONSTRAINT fk_dps_schedules_account
  FOREIGN KEY (dps_account_id) REFERENCES c_dps_accounts (id) ON DELETE CASCADE;

ALTER TABLE c_dps_schedules
  ADD CONSTRAINT uq_dps_schedules_installment UNIQUE (dps_account_id, installment_no);

CREATE INDEX idx_dps_schedules_due ON c_dps_schedules (due_date);
CREATE INDEX idx_dps_schedules_status ON c_dps_schedules (status);

COMMIT;
