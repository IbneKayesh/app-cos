-- 99_constraints.sql
-- Every foreign key, composite unique and foreign-key index for the schema.
-- Run after all table files.

-- 1.2 branches
ALTER TABLE branches
  ADD CONSTRAINT branches_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT branches_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES employees (id),
  ADD CONSTRAINT branches_society_id_branch_code_key UNIQUE (society_id, branch_code);

-- 1.2 branches — indexes
CREATE INDEX IF NOT EXISTS idx_branches_society_id ON branches (society_id);
CREATE INDEX IF NOT EXISTS idx_branches_manager_id ON branches (manager_id);

-- 1.3 society_settings
ALTER TABLE society_settings
  ADD CONSTRAINT society_settings_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT society_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES users (id);

-- 1.3 society_settings — indexes
CREATE INDEX IF NOT EXISTS idx_society_settings_society_id ON society_settings (society_id);
CREATE INDEX IF NOT EXISTS idx_society_settings_updated_by ON society_settings (updated_by);

-- 1.4 branch_settings
ALTER TABLE branch_settings
  ADD CONSTRAINT branch_settings_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT branch_settings_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT branch_settings_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES users (id);

-- 1.4 branch_settings — indexes
CREATE INDEX IF NOT EXISTS idx_branch_settings_society_id ON branch_settings (society_id);
CREATE INDEX IF NOT EXISTS idx_branch_settings_branch_id ON branch_settings (branch_id);
CREATE INDEX IF NOT EXISTS idx_branch_settings_updated_by ON branch_settings (updated_by);

-- 2.2 society_users
ALTER TABLE society_users
  ADD CONSTRAINT society_users_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT society_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- 2.2 society_users — indexes
CREATE INDEX IF NOT EXISTS idx_society_users_society_id ON society_users (society_id);
CREATE INDEX IF NOT EXISTS idx_society_users_user_id ON society_users (user_id);

-- 2.3 user_branch_assignments
ALTER TABLE user_branch_assignments
  ADD CONSTRAINT user_branch_assignments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT user_branch_assignments_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT user_branch_assignments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- 2.3 user_branch_assignments — indexes
CREATE INDEX IF NOT EXISTS idx_user_branch_assignments_society_id ON user_branch_assignments (society_id);
CREATE INDEX IF NOT EXISTS idx_user_branch_assignments_branch_id ON user_branch_assignments (branch_id);
CREATE INDEX IF NOT EXISTS idx_user_branch_assignments_user_id ON user_branch_assignments (user_id);

-- 2.4 roles
ALTER TABLE roles
  ADD CONSTRAINT roles_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 2.4 roles — indexes
CREATE INDEX IF NOT EXISTS idx_roles_society_id ON roles (society_id);

-- 2.6 role_permissions
ALTER TABLE role_permissions
  ADD CONSTRAINT role_permissions_role_id_fkey FOREIGN KEY (role_id) REFERENCES roles (id),
  ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES permissions (id);

-- 2.6 role_permissions — indexes
CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON role_permissions (role_id);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON role_permissions (permission_id);

-- 2.7 user_roles
ALTER TABLE user_roles
  ADD CONSTRAINT user_roles_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT user_roles_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT user_roles_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id),
  ADD CONSTRAINT user_roles_role_id_fkey FOREIGN KEY (role_id) REFERENCES roles (id),
  ADD CONSTRAINT user_roles_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES users (id),
  ADD CONSTRAINT user_roles_user_id_role_id_branch_id_key UNIQUE (user_id, role_id, branch_id);

-- 2.7 user_roles — indexes
CREATE INDEX IF NOT EXISTS idx_user_roles_society_id ON user_roles (society_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_branch_id ON user_roles (branch_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles (user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles (role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_assigned_by ON user_roles (assigned_by);

-- 2.8 user_sessions
ALTER TABLE user_sessions
  ADD CONSTRAINT user_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- 2.8 user_sessions — indexes
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions (user_id);

-- 2.9 audit_logs
ALTER TABLE audit_logs
  ADD CONSTRAINT audit_logs_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT audit_logs_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- 2.9 audit_logs — indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_society_id ON audit_logs (society_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_branch_id ON audit_logs (branch_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs (user_id);

-- 3.1 departments
ALTER TABLE departments
  ADD CONSTRAINT departments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 3.1 departments — indexes
CREATE INDEX IF NOT EXISTS idx_departments_society_id ON departments (society_id);

-- 3.2 designations
ALTER TABLE designations
  ADD CONSTRAINT designations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 3.2 designations — indexes
CREATE INDEX IF NOT EXISTS idx_designations_society_id ON designations (society_id);

-- 3.3 employees
ALTER TABLE employees
  ADD CONSTRAINT employees_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT employees_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id),
  ADD CONSTRAINT employees_department_id_fkey FOREIGN KEY (department_id) REFERENCES departments (id),
  ADD CONSTRAINT employees_designation_id_fkey FOREIGN KEY (designation_id) REFERENCES designations (id),
  ADD CONSTRAINT employees_society_id_employee_code_key UNIQUE (society_id, employee_code);

-- 3.3 employees — indexes
CREATE INDEX IF NOT EXISTS idx_employees_society_id ON employees (society_id);
CREATE INDEX IF NOT EXISTS idx_employees_branch_id ON employees (branch_id);
CREATE INDEX IF NOT EXISTS idx_employees_user_id ON employees (user_id);
CREATE INDEX IF NOT EXISTS idx_employees_department_id ON employees (department_id);
CREATE INDEX IF NOT EXISTS idx_employees_designation_id ON employees (designation_id);

-- 3.4 employee_documents
ALTER TABLE employee_documents
  ADD CONSTRAINT employee_documents_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT employee_documents_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES employees (id);

-- 3.4 employee_documents — indexes
CREATE INDEX IF NOT EXISTS idx_employee_documents_society_id ON employee_documents (society_id);
CREATE INDEX IF NOT EXISTS idx_employee_documents_employee_id ON employee_documents (employee_id);

-- 3.5 salary_components
ALTER TABLE salary_components
  ADD CONSTRAINT salary_components_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 3.5 salary_components — indexes
CREATE INDEX IF NOT EXISTS idx_salary_components_society_id ON salary_components (society_id);

-- 3.6 employee_salary_structures
ALTER TABLE employee_salary_structures
  ADD CONSTRAINT employee_salary_structures_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT employee_salary_structures_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES employees (id),
  ADD CONSTRAINT employee_salary_structures_component_id_fkey FOREIGN KEY (component_id) REFERENCES salary_components (id);

-- 3.6 employee_salary_structures — indexes
CREATE INDEX IF NOT EXISTS idx_employee_salary_structures_society_id ON employee_salary_structures (society_id);
CREATE INDEX IF NOT EXISTS idx_employee_salary_structures_employee_id ON employee_salary_structures (employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_salary_structures_component_id ON employee_salary_structures (component_id);

-- 3.7 salary_periods
ALTER TABLE salary_periods
  ADD CONSTRAINT salary_periods_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT salary_periods_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id);

-- 3.7 salary_periods — indexes
CREATE INDEX IF NOT EXISTS idx_salary_periods_society_id ON salary_periods (society_id);
CREATE INDEX IF NOT EXISTS idx_salary_periods_branch_id ON salary_periods (branch_id);

-- 3.8 salary_slips
ALTER TABLE salary_slips
  ADD CONSTRAINT salary_slips_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT salary_slips_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT salary_slips_salary_period_id_fkey FOREIGN KEY (salary_period_id) REFERENCES salary_periods (id),
  ADD CONSTRAINT salary_slips_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES employees (id),
  ADD CONSTRAINT salary_slips_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id);

-- 3.8 salary_slips — indexes
CREATE INDEX IF NOT EXISTS idx_salary_slips_society_id ON salary_slips (society_id);
CREATE INDEX IF NOT EXISTS idx_salary_slips_branch_id ON salary_slips (branch_id);
CREATE INDEX IF NOT EXISTS idx_salary_slips_salary_period_id ON salary_slips (salary_period_id);
CREATE INDEX IF NOT EXISTS idx_salary_slips_employee_id ON salary_slips (employee_id);
CREATE INDEX IF NOT EXISTS idx_salary_slips_journal_entry_id ON salary_slips (journal_entry_id);

-- 3.9 salary_slip_items
ALTER TABLE salary_slip_items
  ADD CONSTRAINT salary_slip_items_salary_slip_id_fkey FOREIGN KEY (salary_slip_id) REFERENCES salary_slips (id),
  ADD CONSTRAINT salary_slip_items_component_id_fkey FOREIGN KEY (component_id) REFERENCES salary_components (id);

-- 3.9 salary_slip_items — indexes
CREATE INDEX IF NOT EXISTS idx_salary_slip_items_salary_slip_id ON salary_slip_items (salary_slip_id);
CREATE INDEX IF NOT EXISTS idx_salary_slip_items_component_id ON salary_slip_items (component_id);

-- 3.10 employee_attendance
ALTER TABLE employee_attendance
  ADD CONSTRAINT employee_attendance_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT employee_attendance_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT employee_attendance_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES employees (id);

-- 3.10 employee_attendance — indexes
CREATE INDEX IF NOT EXISTS idx_employee_attendance_society_id ON employee_attendance (society_id);
CREATE INDEX IF NOT EXISTS idx_employee_attendance_branch_id ON employee_attendance (branch_id);
CREATE INDEX IF NOT EXISTS idx_employee_attendance_employee_id ON employee_attendance (employee_id);

-- 4.1 members
ALTER TABLE members
  ADD CONSTRAINT members_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT members_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT members_society_id_member_no_key UNIQUE (society_id, member_no);

-- 4.1 members — indexes
CREATE INDEX IF NOT EXISTS idx_members_society_id ON members (society_id);
CREATE INDEX IF NOT EXISTS idx_members_branch_id ON members (branch_id);
CREATE INDEX IF NOT EXISTS idx_members_society_id_branch_id ON members (society_id, branch_id);
CREATE INDEX IF NOT EXISTS idx_members_society_id_nid_number ON members (society_id, nid_number);

-- 4.2 member_documents
ALTER TABLE member_documents
  ADD CONSTRAINT member_documents_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT member_documents_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id);

-- 4.2 member_documents — indexes
CREATE INDEX IF NOT EXISTS idx_member_documents_society_id ON member_documents (society_id);
CREATE INDEX IF NOT EXISTS idx_member_documents_member_id ON member_documents (member_id);

-- 4.3 member_nominees
ALTER TABLE member_nominees
  ADD CONSTRAINT member_nominees_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT member_nominees_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id);

-- 4.3 member_nominees — indexes
CREATE INDEX IF NOT EXISTS idx_member_nominees_society_id ON member_nominees (society_id);
CREATE INDEX IF NOT EXISTS idx_member_nominees_member_id ON member_nominees (member_id);

-- 4.4 member_shares
ALTER TABLE member_shares
  ADD CONSTRAINT member_shares_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT member_shares_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT member_shares_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id);

-- 4.4 member_shares — indexes
CREATE INDEX IF NOT EXISTS idx_member_shares_society_id ON member_shares (society_id);
CREATE INDEX IF NOT EXISTS idx_member_shares_branch_id ON member_shares (branch_id);
CREATE INDEX IF NOT EXISTS idx_member_shares_member_id ON member_shares (member_id);

-- 4.5 member_status_history
ALTER TABLE member_status_history
  ADD CONSTRAINT member_status_history_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT member_status_history_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT member_status_history_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES users (id);

-- 4.5 member_status_history — indexes
CREATE INDEX IF NOT EXISTS idx_member_status_history_society_id ON member_status_history (society_id);
CREATE INDEX IF NOT EXISTS idx_member_status_history_member_id ON member_status_history (member_id);
CREATE INDEX IF NOT EXISTS idx_member_status_history_changed_by ON member_status_history (changed_by);

-- 5.1 product_types
ALTER TABLE product_types
  ADD CONSTRAINT product_types_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 5.1 product_types — indexes
CREATE INDEX IF NOT EXISTS idx_product_types_society_id ON product_types (society_id);

-- 5.2 product_rules
ALTER TABLE product_rules
  ADD CONSTRAINT product_rules_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT product_rules_product_type_id_fkey FOREIGN KEY (product_type_id) REFERENCES product_types (id);

-- 5.2 product_rules — indexes
CREATE INDEX IF NOT EXISTS idx_product_rules_society_id ON product_rules (society_id);
CREATE INDEX IF NOT EXISTS idx_product_rules_product_type_id ON product_rules (product_type_id);

-- 5.3 member_accounts
ALTER TABLE member_accounts
  ADD CONSTRAINT member_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT member_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT member_accounts_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT member_accounts_product_type_id_fkey FOREIGN KEY (product_type_id) REFERENCES product_types (id),
  ADD CONSTRAINT member_accounts_ledger_account_id_fkey FOREIGN KEY (ledger_account_id) REFERENCES chart_of_accounts (id),
  ADD CONSTRAINT member_accounts_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id),
  ADD CONSTRAINT member_accounts_society_id_account_no_key UNIQUE (society_id, account_no);

-- 5.3 member_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_member_accounts_society_id ON member_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_member_accounts_branch_id ON member_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_member_accounts_member_id ON member_accounts (member_id);
CREATE INDEX IF NOT EXISTS idx_member_accounts_product_type_id ON member_accounts (product_type_id);
CREATE INDEX IF NOT EXISTS idx_member_accounts_ledger_account_id ON member_accounts (ledger_account_id);
CREATE INDEX IF NOT EXISTS idx_member_accounts_created_by ON member_accounts (created_by);

-- 5.4 account_status_history
ALTER TABLE account_status_history
  ADD CONSTRAINT account_status_history_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  -- account_id here is the member account (5.3), not a ledger account.
  ADD CONSTRAINT account_status_history_account_id_fkey FOREIGN KEY (account_id) REFERENCES member_accounts (id),
  ADD CONSTRAINT account_status_history_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES users (id);

-- 5.4 account_status_history — indexes
CREATE INDEX IF NOT EXISTS idx_account_status_history_society_id ON account_status_history (society_id);
CREATE INDEX IF NOT EXISTS idx_account_status_history_account_id ON account_status_history (account_id);
CREATE INDEX IF NOT EXISTS idx_account_status_history_changed_by ON account_status_history (changed_by);

-- 6.1 savings_accounts
ALTER TABLE savings_accounts
  ADD CONSTRAINT savings_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT savings_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT savings_accounts_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id);

-- 6.1 savings_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_savings_accounts_society_id ON savings_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_savings_accounts_branch_id ON savings_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_savings_accounts_member_account_id ON savings_accounts (member_account_id);

-- 6.2 savings_profit_calculations
ALTER TABLE savings_profit_calculations
  ADD CONSTRAINT savings_profit_calculations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT savings_profit_calculations_savings_account_id_fkey FOREIGN KEY (savings_account_id) REFERENCES savings_accounts (id),
  ADD CONSTRAINT savings_profit_calculations_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id);

-- 6.2 savings_profit_calculations — indexes
CREATE INDEX IF NOT EXISTS idx_savings_profit_calculations_society_id ON savings_profit_calculations (society_id);
CREATE INDEX IF NOT EXISTS idx_savings_profit_calculations_savings_account_id ON savings_profit_calculations (savings_account_id);
CREATE INDEX IF NOT EXISTS idx_savings_profit_calculations_journal_entry_id ON savings_profit_calculations (journal_entry_id);

-- 7.1 dps_accounts
ALTER TABLE dps_accounts
  ADD CONSTRAINT dps_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT dps_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT dps_accounts_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id);

-- 7.1 dps_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_dps_accounts_society_id ON dps_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_dps_accounts_branch_id ON dps_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_dps_accounts_member_account_id ON dps_accounts (member_account_id);

-- 7.2 dps_schedules
ALTER TABLE dps_schedules
  ADD CONSTRAINT dps_schedules_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT dps_schedules_dps_account_id_fkey FOREIGN KEY (dps_account_id) REFERENCES dps_accounts (id),
  ADD CONSTRAINT dps_schedules_dps_account_id_installment_no_key UNIQUE (dps_account_id, installment_no);

-- 7.2 dps_schedules — indexes
CREATE INDEX IF NOT EXISTS idx_dps_schedules_society_id ON dps_schedules (society_id);
CREATE INDEX IF NOT EXISTS idx_dps_schedules_dps_account_id ON dps_schedules (dps_account_id);

-- 7.3 dps_maturity_calculations
ALTER TABLE dps_maturity_calculations
  ADD CONSTRAINT dps_maturity_calculations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT dps_maturity_calculations_dps_account_id_fkey FOREIGN KEY (dps_account_id) REFERENCES dps_accounts (id),
  ADD CONSTRAINT dps_maturity_calculations_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 7.3 dps_maturity_calculations — indexes
CREATE INDEX IF NOT EXISTS idx_dps_maturity_calculations_society_id ON dps_maturity_calculations (society_id);
CREATE INDEX IF NOT EXISTS idx_dps_maturity_calculations_dps_account_id ON dps_maturity_calculations (dps_account_id);
CREATE INDEX IF NOT EXISTS idx_dps_maturity_calculations_approved_by ON dps_maturity_calculations (approved_by);

-- 8.1 fdr_accounts
ALTER TABLE fdr_accounts
  ADD CONSTRAINT fdr_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT fdr_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT fdr_accounts_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id);

-- 8.1 fdr_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_fdr_accounts_society_id ON fdr_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_fdr_accounts_branch_id ON fdr_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_fdr_accounts_member_account_id ON fdr_accounts (member_account_id);

-- 8.2 fdr_profit_schedules
ALTER TABLE fdr_profit_schedules
  ADD CONSTRAINT fdr_profit_schedules_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT fdr_profit_schedules_fdr_account_id_fkey FOREIGN KEY (fdr_account_id) REFERENCES fdr_accounts (id);

-- 8.2 fdr_profit_schedules — indexes
CREATE INDEX IF NOT EXISTS idx_fdr_profit_schedules_society_id ON fdr_profit_schedules (society_id);
CREATE INDEX IF NOT EXISTS idx_fdr_profit_schedules_fdr_account_id ON fdr_profit_schedules (fdr_account_id);

-- 8.3 fdr_renewals
ALTER TABLE fdr_renewals
  ADD CONSTRAINT fdr_renewals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT fdr_renewals_fdr_account_id_fkey FOREIGN KEY (fdr_account_id) REFERENCES fdr_accounts (id),
  ADD CONSTRAINT fdr_renewals_new_account_id_fkey FOREIGN KEY (new_account_id) REFERENCES fdr_accounts (id),
  ADD CONSTRAINT fdr_renewals_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 8.3 fdr_renewals — indexes
CREATE INDEX IF NOT EXISTS idx_fdr_renewals_society_id ON fdr_renewals (society_id);
CREATE INDEX IF NOT EXISTS idx_fdr_renewals_fdr_account_id ON fdr_renewals (fdr_account_id);
CREATE INDEX IF NOT EXISTS idx_fdr_renewals_new_account_id ON fdr_renewals (new_account_id);
CREATE INDEX IF NOT EXISTS idx_fdr_renewals_approved_by ON fdr_renewals (approved_by);

-- 8.4 fdr_withdrawals
ALTER TABLE fdr_withdrawals
  ADD CONSTRAINT fdr_withdrawals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT fdr_withdrawals_fdr_account_id_fkey FOREIGN KEY (fdr_account_id) REFERENCES fdr_accounts (id),
  ADD CONSTRAINT fdr_withdrawals_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT fdr_withdrawals_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 8.4 fdr_withdrawals — indexes
CREATE INDEX IF NOT EXISTS idx_fdr_withdrawals_society_id ON fdr_withdrawals (society_id);
CREATE INDEX IF NOT EXISTS idx_fdr_withdrawals_fdr_account_id ON fdr_withdrawals (fdr_account_id);
CREATE INDEX IF NOT EXISTS idx_fdr_withdrawals_journal_entry_id ON fdr_withdrawals (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_fdr_withdrawals_approved_by ON fdr_withdrawals (approved_by);

-- 9.1 loan_applications
ALTER TABLE loan_applications
  ADD CONSTRAINT loan_applications_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_applications_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT loan_applications_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT loan_applications_product_type_id_fkey FOREIGN KEY (product_type_id) REFERENCES product_types (id),
  ADD CONSTRAINT loan_applications_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id);

-- 9.1 loan_applications — indexes
CREATE INDEX IF NOT EXISTS idx_loan_applications_society_id ON loan_applications (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_applications_branch_id ON loan_applications (branch_id);
CREATE INDEX IF NOT EXISTS idx_loan_applications_member_id ON loan_applications (member_id);
CREATE INDEX IF NOT EXISTS idx_loan_applications_product_type_id ON loan_applications (product_type_id);
CREATE INDEX IF NOT EXISTS idx_loan_applications_created_by ON loan_applications (created_by);

-- 9.2 loan_approvals
ALTER TABLE loan_approvals
  ADD CONSTRAINT loan_approvals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_approvals_loan_application_id_fkey FOREIGN KEY (loan_application_id) REFERENCES loan_applications (id),
  ADD CONSTRAINT loan_approvals_approver_id_fkey FOREIGN KEY (approver_id) REFERENCES users (id);

-- 9.2 loan_approvals — indexes
CREATE INDEX IF NOT EXISTS idx_loan_approvals_society_id ON loan_approvals (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_approvals_loan_application_id ON loan_approvals (loan_application_id);
CREATE INDEX IF NOT EXISTS idx_loan_approvals_approver_id ON loan_approvals (approver_id);

-- 9.3 loan_accounts
ALTER TABLE loan_accounts
  ADD CONSTRAINT loan_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT loan_accounts_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id),
  ADD CONSTRAINT loan_accounts_loan_application_id_fkey FOREIGN KEY (loan_application_id) REFERENCES loan_applications (id);

-- 9.3 loan_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_loan_accounts_society_id ON loan_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_accounts_branch_id ON loan_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_loan_accounts_member_account_id ON loan_accounts (member_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_accounts_loan_application_id ON loan_accounts (loan_application_id);

-- 9.4 loan_guarantors
ALTER TABLE loan_guarantors
  ADD CONSTRAINT loan_guarantors_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_guarantors_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_guarantors_guarantor_member_id_fkey FOREIGN KEY (guarantor_member_id) REFERENCES members (id);

-- 9.4 loan_guarantors — indexes
CREATE INDEX IF NOT EXISTS idx_loan_guarantors_society_id ON loan_guarantors (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_guarantors_loan_account_id ON loan_guarantors (loan_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_guarantors_guarantor_member_id ON loan_guarantors (guarantor_member_id);

-- 9.5 guarantor_obligations
ALTER TABLE guarantor_obligations
  ADD CONSTRAINT guarantor_obligations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT guarantor_obligations_guarantor_member_id_fkey FOREIGN KEY (guarantor_member_id) REFERENCES members (id),
  ADD CONSTRAINT guarantor_obligations_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id);

-- 9.5 guarantor_obligations — indexes
CREATE INDEX IF NOT EXISTS idx_guarantor_obligations_society_id ON guarantor_obligations (society_id);
CREATE INDEX IF NOT EXISTS idx_guarantor_obligations_guarantor_member_id ON guarantor_obligations (guarantor_member_id);
CREATE INDEX IF NOT EXISTS idx_guarantor_obligations_loan_account_id ON guarantor_obligations (loan_account_id);

-- 9.6 loan_disbursements
ALTER TABLE loan_disbursements
  ADD CONSTRAINT loan_disbursements_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_disbursements_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT loan_disbursements_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_disbursements_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id),
  ADD CONSTRAINT loan_disbursements_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT loan_disbursements_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id),
  ADD CONSTRAINT loan_disbursements_paid_by_fkey FOREIGN KEY (paid_by) REFERENCES users (id);

-- 9.6 loan_disbursements — indexes
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_society_id ON loan_disbursements (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_branch_id ON loan_disbursements (branch_id);
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_loan_account_id ON loan_disbursements (loan_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_bank_account_id ON loan_disbursements (bank_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_journal_entry_id ON loan_disbursements (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_approved_by ON loan_disbursements (approved_by);
CREATE INDEX IF NOT EXISTS idx_loan_disbursements_paid_by ON loan_disbursements (paid_by);

-- 9.7 loan_schedules
ALTER TABLE loan_schedules
  ADD CONSTRAINT loan_schedules_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_schedules_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_schedules_loan_account_id_installment_no_key UNIQUE (loan_account_id, installment_no);

-- 9.7 loan_schedules — indexes
CREATE INDEX IF NOT EXISTS idx_loan_schedules_society_id ON loan_schedules (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_schedules_loan_account_id ON loan_schedules (loan_account_id);

-- 9.8 loan_payments
ALTER TABLE loan_payments
  ADD CONSTRAINT loan_payments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_payments_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT loan_payments_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_payments_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT loan_payments_collected_by_fkey FOREIGN KEY (collected_by) REFERENCES users (id),
  ADD CONSTRAINT loan_payments_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES receipts (id);

-- 9.8 loan_payments — indexes
CREATE INDEX IF NOT EXISTS idx_loan_payments_society_id ON loan_payments (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_payments_branch_id ON loan_payments (branch_id);
CREATE INDEX IF NOT EXISTS idx_loan_payments_loan_account_id ON loan_payments (loan_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_payments_transaction_id ON loan_payments (transaction_id);
CREATE INDEX IF NOT EXISTS idx_loan_payments_collected_by ON loan_payments (collected_by);
CREATE INDEX IF NOT EXISTS idx_loan_payments_receipt_id ON loan_payments (receipt_id);

-- 9.9 loan_penalties
ALTER TABLE loan_penalties
  ADD CONSTRAINT loan_penalties_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_penalties_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_penalties_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES loan_schedules (id);

-- 9.9 loan_penalties — indexes
CREATE INDEX IF NOT EXISTS idx_loan_penalties_society_id ON loan_penalties (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_penalties_loan_account_id ON loan_penalties (loan_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_penalties_schedule_id ON loan_penalties (schedule_id);

-- 9.10 loan_reschedules
ALTER TABLE loan_reschedules
  ADD CONSTRAINT loan_reschedules_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_reschedules_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_reschedules_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 9.10 loan_reschedules — indexes
CREATE INDEX IF NOT EXISTS idx_loan_reschedules_society_id ON loan_reschedules (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_reschedules_loan_account_id ON loan_reschedules (loan_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_reschedules_approved_by ON loan_reschedules (approved_by);

-- 9.11 loan_closures
ALTER TABLE loan_closures
  ADD CONSTRAINT loan_closures_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT loan_closures_loan_account_id_fkey FOREIGN KEY (loan_account_id) REFERENCES loan_accounts (id),
  ADD CONSTRAINT loan_closures_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT loan_closures_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 9.11 loan_closures — indexes
CREATE INDEX IF NOT EXISTS idx_loan_closures_society_id ON loan_closures (society_id);
CREATE INDEX IF NOT EXISTS idx_loan_closures_loan_account_id ON loan_closures (loan_account_id);
CREATE INDEX IF NOT EXISTS idx_loan_closures_transaction_id ON loan_closures (transaction_id);
CREATE INDEX IF NOT EXISTS idx_loan_closures_approved_by ON loan_closures (approved_by);

-- 10.1 collection_batches
ALTER TABLE collection_batches
  ADD CONSTRAINT collection_batches_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT collection_batches_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT collection_batches_collector_id_fkey FOREIGN KEY (collector_id) REFERENCES users (id),
  ADD CONSTRAINT collection_batches_verified_by_fkey FOREIGN KEY (verified_by) REFERENCES users (id);

-- 10.1 collection_batches — indexes
CREATE INDEX IF NOT EXISTS idx_collection_batches_society_id ON collection_batches (society_id);
CREATE INDEX IF NOT EXISTS idx_collection_batches_branch_id ON collection_batches (branch_id);
CREATE INDEX IF NOT EXISTS idx_collection_batches_collector_id ON collection_batches (collector_id);
CREATE INDEX IF NOT EXISTS idx_collection_batches_verified_by ON collection_batches (verified_by);

-- 10.2 collections
ALTER TABLE collections
  ADD CONSTRAINT collections_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT collections_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT collections_batch_id_fkey FOREIGN KEY (batch_id) REFERENCES collection_batches (id),
  ADD CONSTRAINT collections_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT collections_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id),
  ADD CONSTRAINT collections_collector_id_fkey FOREIGN KEY (collector_id) REFERENCES users (id),
  ADD CONSTRAINT collections_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT collections_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES receipts (id);

-- 10.2 collections — indexes
CREATE INDEX IF NOT EXISTS idx_collections_society_id ON collections (society_id);
CREATE INDEX IF NOT EXISTS idx_collections_branch_id ON collections (branch_id);
CREATE INDEX IF NOT EXISTS idx_collections_batch_id ON collections (batch_id);
CREATE INDEX IF NOT EXISTS idx_collections_member_id ON collections (member_id);
CREATE INDEX IF NOT EXISTS idx_collections_member_account_id ON collections (member_account_id);
CREATE INDEX IF NOT EXISTS idx_collections_collector_id ON collections (collector_id);
CREATE INDEX IF NOT EXISTS idx_collections_transaction_id ON collections (transaction_id);
CREATE INDEX IF NOT EXISTS idx_collections_receipt_id ON collections (receipt_id);

-- 10.3 cash_handovers
ALTER TABLE cash_handovers
  ADD CONSTRAINT cash_handovers_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT cash_handovers_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT cash_handovers_batch_id_fkey FOREIGN KEY (batch_id) REFERENCES collection_batches (id),
  ADD CONSTRAINT cash_handovers_collector_id_fkey FOREIGN KEY (collector_id) REFERENCES users (id),
  ADD CONSTRAINT cash_handovers_received_by_fkey FOREIGN KEY (received_by) REFERENCES users (id);

-- 10.3 cash_handovers — indexes
CREATE INDEX IF NOT EXISTS idx_cash_handovers_society_id ON cash_handovers (society_id);
CREATE INDEX IF NOT EXISTS idx_cash_handovers_branch_id ON cash_handovers (branch_id);
CREATE INDEX IF NOT EXISTS idx_cash_handovers_batch_id ON cash_handovers (batch_id);
CREATE INDEX IF NOT EXISTS idx_cash_handovers_collector_id ON cash_handovers (collector_id);
CREATE INDEX IF NOT EXISTS idx_cash_handovers_received_by ON cash_handovers (received_by);

-- 10.4 installment_payments
ALTER TABLE installment_payments
  ADD CONSTRAINT installment_payments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT installment_payments_schedule_id_fkey FOREIGN KEY (schedule_id) REFERENCES loan_schedules (id),
  ADD CONSTRAINT installment_payments_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id);

-- 10.4 installment_payments — indexes
CREATE INDEX IF NOT EXISTS idx_installment_payments_society_id ON installment_payments (society_id);
CREATE INDEX IF NOT EXISTS idx_installment_payments_schedule_id ON installment_payments (schedule_id);
CREATE INDEX IF NOT EXISTS idx_installment_payments_transaction_id ON installment_payments (transaction_id);

-- 10.5 payment_methods
ALTER TABLE payment_methods
  ADD CONSTRAINT payment_methods_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 10.5 payment_methods — indexes
CREATE INDEX IF NOT EXISTS idx_payment_methods_society_id ON payment_methods (society_id);

-- 10.6 receipts
ALTER TABLE receipts
  ADD CONSTRAINT receipts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT receipts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT receipts_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT receipts_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT receipts_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
  ADD CONSTRAINT receipts_issued_by_fkey FOREIGN KEY (issued_by) REFERENCES users (id),
  ADD CONSTRAINT receipts_society_id_receipt_no_key UNIQUE (society_id, receipt_no);

-- 10.6 receipts — indexes
CREATE INDEX IF NOT EXISTS idx_receipts_society_id ON receipts (society_id);
CREATE INDEX IF NOT EXISTS idx_receipts_branch_id ON receipts (branch_id);
CREATE INDEX IF NOT EXISTS idx_receipts_transaction_id ON receipts (transaction_id);
CREATE INDEX IF NOT EXISTS idx_receipts_member_id ON receipts (member_id);
CREATE INDEX IF NOT EXISTS idx_receipts_payment_method_id ON receipts (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_receipts_issued_by ON receipts (issued_by);

-- 10.7 daily_collection_summaries
ALTER TABLE daily_collection_summaries
  ADD CONSTRAINT daily_collection_summaries_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT daily_collection_summaries_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT daily_collection_summaries_collector_id_fkey FOREIGN KEY (collector_id) REFERENCES users (id);

-- 10.7 daily_collection_summaries — indexes
CREATE INDEX IF NOT EXISTS idx_daily_collection_summaries_society_id ON daily_collection_summaries (society_id);
CREATE INDEX IF NOT EXISTS idx_daily_collection_summaries_branch_id ON daily_collection_summaries (branch_id);
CREATE INDEX IF NOT EXISTS idx_daily_collection_summaries_collector_id ON daily_collection_summaries (collector_id);

-- 11.1 transactions
ALTER TABLE transactions
  ADD CONSTRAINT transactions_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT transactions_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT transactions_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT transactions_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
  ADD CONSTRAINT transactions_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT transactions_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id),
  ADD CONSTRAINT transactions_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id),
  ADD CONSTRAINT transactions_posted_by_fkey FOREIGN KEY (posted_by) REFERENCES users (id),
  ADD CONSTRAINT transactions_society_id_transaction_no_key UNIQUE (society_id, transaction_no);

-- 11.1 transactions — indexes
CREATE INDEX IF NOT EXISTS idx_transactions_society_id ON transactions (society_id);
CREATE INDEX IF NOT EXISTS idx_transactions_branch_id ON transactions (branch_id);
CREATE INDEX IF NOT EXISTS idx_transactions_member_id ON transactions (member_id);
CREATE INDEX IF NOT EXISTS idx_transactions_payment_method_id ON transactions (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_transactions_journal_entry_id ON transactions (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_by ON transactions (created_by);
CREATE INDEX IF NOT EXISTS idx_transactions_approved_by ON transactions (approved_by);
CREATE INDEX IF NOT EXISTS idx_transactions_posted_by ON transactions (posted_by);

-- 11.2 transaction_details
ALTER TABLE transaction_details
  ADD CONSTRAINT transaction_details_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT transaction_details_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT transaction_details_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id);

-- 11.2 transaction_details — indexes
CREATE INDEX IF NOT EXISTS idx_transaction_details_society_id ON transaction_details (society_id);
CREATE INDEX IF NOT EXISTS idx_transaction_details_transaction_id ON transaction_details (transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_details_member_account_id ON transaction_details (member_account_id);

-- 11.3 transaction_reversals
ALTER TABLE transaction_reversals
  ADD CONSTRAINT transaction_reversals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT transaction_reversals_original_transaction_id_fkey FOREIGN KEY (original_transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT transaction_reversals_reversal_transaction_id_fkey FOREIGN KEY (reversal_transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT transaction_reversals_reversed_by_fkey FOREIGN KEY (reversed_by) REFERENCES users (id);

-- 11.3 transaction_reversals — indexes
CREATE INDEX IF NOT EXISTS idx_transaction_reversals_society_id ON transaction_reversals (society_id);
CREATE INDEX IF NOT EXISTS idx_transaction_reversals_original_transaction_id ON transaction_reversals (original_transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_reversals_reversal_transaction_id ON transaction_reversals (reversal_transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_reversals_reversed_by ON transaction_reversals (reversed_by);

-- 11.4 transaction_approvals
ALTER TABLE transaction_approvals
  ADD CONSTRAINT transaction_approvals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT transaction_approvals_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT transaction_approvals_approver_id_fkey FOREIGN KEY (approver_id) REFERENCES users (id);

-- 11.4 transaction_approvals — indexes
CREATE INDEX IF NOT EXISTS idx_transaction_approvals_society_id ON transaction_approvals (society_id);
CREATE INDEX IF NOT EXISTS idx_transaction_approvals_transaction_id ON transaction_approvals (transaction_id);
CREATE INDEX IF NOT EXISTS idx_transaction_approvals_approver_id ON transaction_approvals (approver_id);

-- 11.5 account_transfers
ALTER TABLE account_transfers
  ADD CONSTRAINT account_transfers_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT account_transfers_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT account_transfers_from_account_id_fkey FOREIGN KEY (from_account_id) REFERENCES member_accounts (id),
  ADD CONSTRAINT account_transfers_to_account_id_fkey FOREIGN KEY (to_account_id) REFERENCES member_accounts (id),
  ADD CONSTRAINT account_transfers_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id);

-- 11.5 account_transfers — indexes
CREATE INDEX IF NOT EXISTS idx_account_transfers_society_id ON account_transfers (society_id);
CREATE INDEX IF NOT EXISTS idx_account_transfers_branch_id ON account_transfers (branch_id);
CREATE INDEX IF NOT EXISTS idx_account_transfers_from_account_id ON account_transfers (from_account_id);
CREATE INDEX IF NOT EXISTS idx_account_transfers_to_account_id ON account_transfers (to_account_id);
CREATE INDEX IF NOT EXISTS idx_account_transfers_transaction_id ON account_transfers (transaction_id);

-- 12.1 chart_of_accounts
ALTER TABLE chart_of_accounts
  ADD CONSTRAINT chart_of_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT chart_of_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT chart_of_accounts_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES chart_of_accounts (id),
  ADD CONSTRAINT chart_of_accounts_society_id_account_code_key UNIQUE (society_id, account_code);

-- 12.1 chart_of_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_chart_of_accounts_society_id ON chart_of_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_chart_of_accounts_branch_id ON chart_of_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_chart_of_accounts_parent_id ON chart_of_accounts (parent_id);

-- 12.2 accounting_periods
ALTER TABLE accounting_periods
  ADD CONSTRAINT accounting_periods_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT accounting_periods_financial_year_id_fkey FOREIGN KEY (financial_year_id) REFERENCES financial_years (id);

-- 12.2 accounting_periods — indexes
CREATE INDEX IF NOT EXISTS idx_accounting_periods_society_id ON accounting_periods (society_id);
CREATE INDEX IF NOT EXISTS idx_accounting_periods_financial_year_id ON accounting_periods (financial_year_id);

-- 12.3 financial_years
ALTER TABLE financial_years
  ADD CONSTRAINT financial_years_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 12.3 financial_years — indexes
CREATE INDEX IF NOT EXISTS idx_financial_years_society_id ON financial_years (society_id);

-- 12.4 journal_entries
ALTER TABLE journal_entries
  ADD CONSTRAINT journal_entries_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT journal_entries_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT journal_entries_financial_year_id_fkey FOREIGN KEY (financial_year_id) REFERENCES financial_years (id),
  ADD CONSTRAINT journal_entries_accounting_period_id_fkey FOREIGN KEY (accounting_period_id) REFERENCES accounting_periods (id),
  ADD CONSTRAINT journal_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id),
  ADD CONSTRAINT journal_entries_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id),
  ADD CONSTRAINT journal_entries_posted_by_fkey FOREIGN KEY (posted_by) REFERENCES users (id),
  ADD CONSTRAINT journal_entries_society_id_journal_no_key UNIQUE (society_id, journal_no);

-- 12.4 journal_entries — indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_society_id ON journal_entries (society_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_branch_id ON journal_entries (branch_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_financial_year_id ON journal_entries (financial_year_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_accounting_period_id ON journal_entries (accounting_period_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_by ON journal_entries (created_by);
CREATE INDEX IF NOT EXISTS idx_journal_entries_approved_by ON journal_entries (approved_by);
CREATE INDEX IF NOT EXISTS idx_journal_entries_posted_by ON journal_entries (posted_by);

-- 12.5 journal_lines
ALTER TABLE journal_lines
  ADD CONSTRAINT journal_lines_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT journal_lines_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT journal_lines_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT journal_lines_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id),
  ADD CONSTRAINT journal_lines_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id);

-- 12.5 journal_lines — indexes
CREATE INDEX IF NOT EXISTS idx_journal_lines_society_id ON journal_lines (society_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_branch_id ON journal_lines (branch_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_journal_entry_id ON journal_lines (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account_id ON journal_lines (account_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_member_id ON journal_lines (member_id);

-- 12.6 account_opening_balances
ALTER TABLE account_opening_balances
  ADD CONSTRAINT account_opening_balances_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT account_opening_balances_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT account_opening_balances_financial_year_id_fkey FOREIGN KEY (financial_year_id) REFERENCES financial_years (id),
  ADD CONSTRAINT account_opening_balances_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id),
  ADD CONSTRAINT account_opening_balances_member_account_id_fkey FOREIGN KEY (member_account_id) REFERENCES member_accounts (id);

-- 12.6 account_opening_balances — indexes
CREATE INDEX IF NOT EXISTS idx_account_opening_balances_society_id ON account_opening_balances (society_id);
CREATE INDEX IF NOT EXISTS idx_account_opening_balances_branch_id ON account_opening_balances (branch_id);
CREATE INDEX IF NOT EXISTS idx_account_opening_balances_financial_year_id ON account_opening_balances (financial_year_id);
CREATE INDEX IF NOT EXISTS idx_account_opening_balances_account_id ON account_opening_balances (account_id);
CREATE INDEX IF NOT EXISTS idx_account_opening_balances_member_account_id ON account_opening_balances (member_account_id);

-- 12.7 cash_accounts
ALTER TABLE cash_accounts
  ADD CONSTRAINT cash_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT cash_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT cash_accounts_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id),
  ADD CONSTRAINT cash_accounts_cashier_id_fkey FOREIGN KEY (cashier_id) REFERENCES users (id);

-- 12.7 cash_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_cash_accounts_society_id ON cash_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_cash_accounts_branch_id ON cash_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_cash_accounts_account_id ON cash_accounts (account_id);
CREATE INDEX IF NOT EXISTS idx_cash_accounts_cashier_id ON cash_accounts (cashier_id);

-- 12.8 bank_accounts
ALTER TABLE bank_accounts
  ADD CONSTRAINT bank_accounts_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT bank_accounts_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT bank_accounts_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id);

-- 12.8 bank_accounts — indexes
CREATE INDEX IF NOT EXISTS idx_bank_accounts_society_id ON bank_accounts (society_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_branch_id ON bank_accounts (branch_id);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_account_id ON bank_accounts (account_id);

-- 12.9 bank_transactions
ALTER TABLE bank_transactions
  ADD CONSTRAINT bank_transactions_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT bank_transactions_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT bank_transactions_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id),
  ADD CONSTRAINT bank_transactions_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id);

-- 12.9 bank_transactions — indexes
CREATE INDEX IF NOT EXISTS idx_bank_transactions_society_id ON bank_transactions (society_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_branch_id ON bank_transactions (branch_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_bank_account_id ON bank_transactions (bank_account_id);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_journal_entry_id ON bank_transactions (journal_entry_id);

-- 12.10 bank_reconciliations
ALTER TABLE bank_reconciliations
  ADD CONSTRAINT bank_reconciliations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT bank_reconciliations_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT bank_reconciliations_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id),
  ADD CONSTRAINT bank_reconciliations_reconciled_by_fkey FOREIGN KEY (reconciled_by) REFERENCES users (id);

-- 12.10 bank_reconciliations — indexes
CREATE INDEX IF NOT EXISTS idx_bank_reconciliations_society_id ON bank_reconciliations (society_id);
CREATE INDEX IF NOT EXISTS idx_bank_reconciliations_branch_id ON bank_reconciliations (branch_id);
CREATE INDEX IF NOT EXISTS idx_bank_reconciliations_bank_account_id ON bank_reconciliations (bank_account_id);
CREATE INDEX IF NOT EXISTS idx_bank_reconciliations_reconciled_by ON bank_reconciliations (reconciled_by);

-- 12.11 bank_reconciliation_items
ALTER TABLE bank_reconciliation_items
  ADD CONSTRAINT bank_reconciliation_items_reconciliation_id_fkey FOREIGN KEY (reconciliation_id) REFERENCES bank_reconciliations (id),
  ADD CONSTRAINT bank_reconciliation_items_bank_transaction_id_fkey FOREIGN KEY (bank_transaction_id) REFERENCES bank_transactions (id);

-- 12.11 bank_reconciliation_items — indexes
CREATE INDEX IF NOT EXISTS idx_bank_reconciliation_items_reconciliation_id ON bank_reconciliation_items (reconciliation_id);
CREATE INDEX IF NOT EXISTS idx_bank_reconciliation_items_bank_transaction_id ON bank_reconciliation_items (bank_transaction_id);

-- 12.12 journal_attachments
ALTER TABLE journal_attachments
  ADD CONSTRAINT journal_attachments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT journal_attachments_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT journal_attachments_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES users (id);

-- 12.12 journal_attachments — indexes
CREATE INDEX IF NOT EXISTS idx_journal_attachments_society_id ON journal_attachments (society_id);
CREATE INDEX IF NOT EXISTS idx_journal_attachments_journal_entry_id ON journal_attachments (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_attachments_uploaded_by ON journal_attachments (uploaded_by);

-- 13.1 expense_categories
ALTER TABLE expense_categories
  ADD CONSTRAINT expense_categories_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT expense_categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES expense_categories (id),
  ADD CONSTRAINT expense_categories_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id);

-- 13.1 expense_categories — indexes
CREATE INDEX IF NOT EXISTS idx_expense_categories_society_id ON expense_categories (society_id);
CREATE INDEX IF NOT EXISTS idx_expense_categories_parent_id ON expense_categories (parent_id);
CREATE INDEX IF NOT EXISTS idx_expense_categories_account_id ON expense_categories (account_id);

-- 13.2 expenses
ALTER TABLE expenses
  ADD CONSTRAINT expenses_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT expenses_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT expenses_category_id_fkey FOREIGN KEY (category_id) REFERENCES expense_categories (id),
  ADD CONSTRAINT expenses_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
  ADD CONSTRAINT expenses_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id),
  ADD CONSTRAINT expenses_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT expenses_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id),
  ADD CONSTRAINT expenses_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 13.2 expenses — indexes
CREATE INDEX IF NOT EXISTS idx_expenses_society_id ON expenses (society_id);
CREATE INDEX IF NOT EXISTS idx_expenses_branch_id ON expenses (branch_id);
CREATE INDEX IF NOT EXISTS idx_expenses_category_id ON expenses (category_id);
CREATE INDEX IF NOT EXISTS idx_expenses_payment_method_id ON expenses (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_expenses_bank_account_id ON expenses (bank_account_id);
CREATE INDEX IF NOT EXISTS idx_expenses_journal_entry_id ON expenses (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_expenses_created_by ON expenses (created_by);
CREATE INDEX IF NOT EXISTS idx_expenses_approved_by ON expenses (approved_by);

-- 13.3 expense_approvals
ALTER TABLE expense_approvals
  ADD CONSTRAINT expense_approvals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT expense_approvals_expense_id_fkey FOREIGN KEY (expense_id) REFERENCES expenses (id),
  ADD CONSTRAINT expense_approvals_approver_id_fkey FOREIGN KEY (approver_id) REFERENCES users (id);

-- 13.3 expense_approvals — indexes
CREATE INDEX IF NOT EXISTS idx_expense_approvals_society_id ON expense_approvals (society_id);
CREATE INDEX IF NOT EXISTS idx_expense_approvals_expense_id ON expense_approvals (expense_id);
CREATE INDEX IF NOT EXISTS idx_expense_approvals_approver_id ON expense_approvals (approver_id);

-- 13.4 income_categories
ALTER TABLE income_categories
  ADD CONSTRAINT income_categories_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT income_categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES income_categories (id),
  ADD CONSTRAINT income_categories_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id);

-- 13.4 income_categories — indexes
CREATE INDEX IF NOT EXISTS idx_income_categories_society_id ON income_categories (society_id);
CREATE INDEX IF NOT EXISTS idx_income_categories_parent_id ON income_categories (parent_id);
CREATE INDEX IF NOT EXISTS idx_income_categories_account_id ON income_categories (account_id);

-- 13.5 income_entries
ALTER TABLE income_entries
  ADD CONSTRAINT income_entries_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT income_entries_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT income_entries_category_id_fkey FOREIGN KEY (category_id) REFERENCES income_categories (id),
  ADD CONSTRAINT income_entries_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
  ADD CONSTRAINT income_entries_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT income_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES users (id);

-- 13.5 income_entries — indexes
CREATE INDEX IF NOT EXISTS idx_income_entries_society_id ON income_entries (society_id);
CREATE INDEX IF NOT EXISTS idx_income_entries_branch_id ON income_entries (branch_id);
CREATE INDEX IF NOT EXISTS idx_income_entries_category_id ON income_entries (category_id);
CREATE INDEX IF NOT EXISTS idx_income_entries_payment_method_id ON income_entries (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_income_entries_journal_entry_id ON income_entries (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_income_entries_created_by ON income_entries (created_by);

-- 14.1 salary_payments
ALTER TABLE salary_payments
  ADD CONSTRAINT salary_payments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT salary_payments_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT salary_payments_salary_slip_id_fkey FOREIGN KEY (salary_slip_id) REFERENCES salary_slips (id),
  ADD CONSTRAINT salary_payments_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
  ADD CONSTRAINT salary_payments_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id),
  ADD CONSTRAINT salary_payments_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT salary_payments_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT salary_payments_paid_by_fkey FOREIGN KEY (paid_by) REFERENCES users (id);

-- 14.1 salary_payments — indexes
CREATE INDEX IF NOT EXISTS idx_salary_payments_society_id ON salary_payments (society_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_branch_id ON salary_payments (branch_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_salary_slip_id ON salary_payments (salary_slip_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_payment_method_id ON salary_payments (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_bank_account_id ON salary_payments (bank_account_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_transaction_id ON salary_payments (transaction_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_journal_entry_id ON salary_payments (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_paid_by ON salary_payments (paid_by);

-- 14.2 employee_advances
ALTER TABLE employee_advances
  ADD CONSTRAINT employee_advances_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT employee_advances_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT employee_advances_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES employees (id),
  ADD CONSTRAINT employee_advances_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id);

-- 14.2 employee_advances — indexes
CREATE INDEX IF NOT EXISTS idx_employee_advances_society_id ON employee_advances (society_id);
CREATE INDEX IF NOT EXISTS idx_employee_advances_branch_id ON employee_advances (branch_id);
CREATE INDEX IF NOT EXISTS idx_employee_advances_employee_id ON employee_advances (employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_advances_journal_entry_id ON employee_advances (journal_entry_id);

-- 15.1 profit_periods
ALTER TABLE profit_periods
  ADD CONSTRAINT profit_periods_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT profit_periods_financial_year_id_fkey FOREIGN KEY (financial_year_id) REFERENCES financial_years (id);

-- 15.1 profit_periods — indexes
CREATE INDEX IF NOT EXISTS idx_profit_periods_society_id ON profit_periods (society_id);
CREATE INDEX IF NOT EXISTS idx_profit_periods_financial_year_id ON profit_periods (financial_year_id);

-- 15.2 reserve_funds
ALTER TABLE reserve_funds
  ADD CONSTRAINT reserve_funds_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT reserve_funds_account_id_fkey FOREIGN KEY (account_id) REFERENCES chart_of_accounts (id);

-- 15.2 reserve_funds — indexes
CREATE INDEX IF NOT EXISTS idx_reserve_funds_society_id ON reserve_funds (society_id);
CREATE INDEX IF NOT EXISTS idx_reserve_funds_account_id ON reserve_funds (account_id);

-- 15.3 reserve_allocations
ALTER TABLE reserve_allocations
  ADD CONSTRAINT reserve_allocations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT reserve_allocations_profit_period_id_fkey FOREIGN KEY (profit_period_id) REFERENCES profit_periods (id),
  ADD CONSTRAINT reserve_allocations_reserve_fund_id_fkey FOREIGN KEY (reserve_fund_id) REFERENCES reserve_funds (id),
  ADD CONSTRAINT reserve_allocations_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT reserve_allocations_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES users (id);

-- 15.3 reserve_allocations — indexes
CREATE INDEX IF NOT EXISTS idx_reserve_allocations_society_id ON reserve_allocations (society_id);
CREATE INDEX IF NOT EXISTS idx_reserve_allocations_profit_period_id ON reserve_allocations (profit_period_id);
CREATE INDEX IF NOT EXISTS idx_reserve_allocations_reserve_fund_id ON reserve_allocations (reserve_fund_id);
CREATE INDEX IF NOT EXISTS idx_reserve_allocations_journal_entry_id ON reserve_allocations (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_reserve_allocations_approved_by ON reserve_allocations (approved_by);

-- 15.4 profit_calculations
ALTER TABLE profit_calculations
  ADD CONSTRAINT profit_calculations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT profit_calculations_profit_period_id_fkey FOREIGN KEY (profit_period_id) REFERENCES profit_periods (id),
  ADD CONSTRAINT profit_calculations_calculated_by_fkey FOREIGN KEY (calculated_by) REFERENCES users (id);

-- 15.4 profit_calculations — indexes
CREATE INDEX IF NOT EXISTS idx_profit_calculations_society_id ON profit_calculations (society_id);
CREATE INDEX IF NOT EXISTS idx_profit_calculations_profit_period_id ON profit_calculations (profit_period_id);
CREATE INDEX IF NOT EXISTS idx_profit_calculations_calculated_by ON profit_calculations (calculated_by);

-- 15.5 profit_allocations
ALTER TABLE profit_allocations
  ADD CONSTRAINT profit_allocations_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT profit_allocations_profit_calculation_id_fkey FOREIGN KEY (profit_calculation_id) REFERENCES profit_calculations (id),
  ADD CONSTRAINT profit_allocations_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT profit_allocations_profit_calculation_id_member_id_key UNIQUE (profit_calculation_id, member_id);

-- 15.5 profit_allocations — indexes
CREATE INDEX IF NOT EXISTS idx_profit_allocations_society_id ON profit_allocations (society_id);
CREATE INDEX IF NOT EXISTS idx_profit_allocations_profit_calculation_id ON profit_allocations (profit_calculation_id);
CREATE INDEX IF NOT EXISTS idx_profit_allocations_member_id ON profit_allocations (member_id);

-- 15.6 profit_approvals
ALTER TABLE profit_approvals
  ADD CONSTRAINT profit_approvals_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT profit_approvals_profit_period_id_fkey FOREIGN KEY (profit_period_id) REFERENCES profit_periods (id),
  ADD CONSTRAINT profit_approvals_approver_id_fkey FOREIGN KEY (approver_id) REFERENCES users (id);

-- 15.6 profit_approvals — indexes
CREATE INDEX IF NOT EXISTS idx_profit_approvals_society_id ON profit_approvals (society_id);
CREATE INDEX IF NOT EXISTS idx_profit_approvals_profit_period_id ON profit_approvals (profit_period_id);
CREATE INDEX IF NOT EXISTS idx_profit_approvals_approver_id ON profit_approvals (approver_id);

-- 15.7 profit_payments
ALTER TABLE profit_payments
  ADD CONSTRAINT profit_payments_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT profit_payments_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT profit_payments_profit_allocation_id_fkey FOREIGN KEY (profit_allocation_id) REFERENCES profit_allocations (id),
  ADD CONSTRAINT profit_payments_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id),
  ADD CONSTRAINT profit_payments_payment_method_id_fkey FOREIGN KEY (payment_method_id) REFERENCES payment_methods (id),
  ADD CONSTRAINT profit_payments_transaction_id_fkey FOREIGN KEY (transaction_id) REFERENCES transactions (id),
  ADD CONSTRAINT profit_payments_journal_entry_id_fkey FOREIGN KEY (journal_entry_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT profit_payments_receipt_id_fkey FOREIGN KEY (receipt_id) REFERENCES receipts (id);

-- 15.7 profit_payments — indexes
CREATE INDEX IF NOT EXISTS idx_profit_payments_society_id ON profit_payments (society_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_branch_id ON profit_payments (branch_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_profit_allocation_id ON profit_payments (profit_allocation_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_member_id ON profit_payments (member_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_payment_method_id ON profit_payments (payment_method_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_transaction_id ON profit_payments (transaction_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_journal_entry_id ON profit_payments (journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_profit_payments_receipt_id ON profit_payments (receipt_id);

-- 16.1 report_templates
ALTER TABLE report_templates
  ADD CONSTRAINT report_templates_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 16.1 report_templates — indexes
CREATE INDEX IF NOT EXISTS idx_report_templates_society_id ON report_templates (society_id);

-- 16.2 report_exports
ALTER TABLE report_exports
  ADD CONSTRAINT report_exports_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT report_exports_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT report_exports_generated_by_fkey FOREIGN KEY (generated_by) REFERENCES users (id);

-- 16.2 report_exports — indexes
CREATE INDEX IF NOT EXISTS idx_report_exports_society_id ON report_exports (society_id);
CREATE INDEX IF NOT EXISTS idx_report_exports_branch_id ON report_exports (branch_id);
CREATE INDEX IF NOT EXISTS idx_report_exports_generated_by ON report_exports (generated_by);

-- 16.3 financial_closings
ALTER TABLE financial_closings
  ADD CONSTRAINT financial_closings_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT financial_closings_financial_year_id_fkey FOREIGN KEY (financial_year_id) REFERENCES financial_years (id),
  ADD CONSTRAINT financial_closings_closing_journal_id_fkey FOREIGN KEY (closing_journal_id) REFERENCES journal_entries (id),
  ADD CONSTRAINT financial_closings_retained_earnings_account_id_fkey FOREIGN KEY (retained_earnings_account_id) REFERENCES chart_of_accounts (id),
  ADD CONSTRAINT financial_closings_closed_by_fkey FOREIGN KEY (closed_by) REFERENCES users (id);

-- 16.3 financial_closings — indexes
CREATE INDEX IF NOT EXISTS idx_financial_closings_society_id ON financial_closings (society_id);
CREATE INDEX IF NOT EXISTS idx_financial_closings_financial_year_id ON financial_closings (financial_year_id);
CREATE INDEX IF NOT EXISTS idx_financial_closings_closing_journal_id ON financial_closings (closing_journal_id);
CREATE INDEX IF NOT EXISTS idx_financial_closings_retained_earnings_account_id ON financial_closings (retained_earnings_account_id);
CREATE INDEX IF NOT EXISTS idx_financial_closings_closed_by ON financial_closings (closed_by);

-- 17.1 documents
ALTER TABLE documents
  ADD CONSTRAINT documents_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT documents_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT documents_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES users (id);

-- 17.1 documents — indexes
CREATE INDEX IF NOT EXISTS idx_documents_society_id ON documents (society_id);
CREATE INDEX IF NOT EXISTS idx_documents_branch_id ON documents (branch_id);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON documents (uploaded_by);

-- 17.2 document_categories
ALTER TABLE document_categories
  ADD CONSTRAINT document_categories_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 17.2 document_categories — indexes
CREATE INDEX IF NOT EXISTS idx_document_categories_society_id ON document_categories (society_id);

-- 18.1 approval_workflows
ALTER TABLE approval_workflows
  ADD CONSTRAINT approval_workflows_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 18.1 approval_workflows — indexes
CREATE INDEX IF NOT EXISTS idx_approval_workflows_society_id ON approval_workflows (society_id);

-- 18.2 approval_workflow_steps
ALTER TABLE approval_workflow_steps
  ADD CONSTRAINT approval_workflow_steps_workflow_id_fkey FOREIGN KEY (workflow_id) REFERENCES approval_workflows (id),
  ADD CONSTRAINT approval_workflow_steps_role_id_fkey FOREIGN KEY (role_id) REFERENCES roles (id);

-- 18.2 approval_workflow_steps — indexes
CREATE INDEX IF NOT EXISTS idx_approval_workflow_steps_workflow_id ON approval_workflow_steps (workflow_id);
CREATE INDEX IF NOT EXISTS idx_approval_workflow_steps_role_id ON approval_workflow_steps (role_id);

-- 18.3 approval_requests
ALTER TABLE approval_requests
  ADD CONSTRAINT approval_requests_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT approval_requests_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT approval_requests_workflow_id_fkey FOREIGN KEY (workflow_id) REFERENCES approval_workflows (id),
  ADD CONSTRAINT approval_requests_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES users (id);

-- 18.3 approval_requests — indexes
CREATE INDEX IF NOT EXISTS idx_approval_requests_society_id ON approval_requests (society_id);
CREATE INDEX IF NOT EXISTS idx_approval_requests_branch_id ON approval_requests (branch_id);
CREATE INDEX IF NOT EXISTS idx_approval_requests_workflow_id ON approval_requests (workflow_id);
CREATE INDEX IF NOT EXISTS idx_approval_requests_requested_by ON approval_requests (requested_by);

-- 18.4 approval_request_actions
ALTER TABLE approval_request_actions
  ADD CONSTRAINT approval_request_actions_approval_request_id_fkey FOREIGN KEY (approval_request_id) REFERENCES approval_requests (id),
  ADD CONSTRAINT approval_request_actions_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- 18.4 approval_request_actions — indexes
CREATE INDEX IF NOT EXISTS idx_approval_request_actions_approval_request_id ON approval_request_actions (approval_request_id);
CREATE INDEX IF NOT EXISTS idx_approval_request_actions_user_id ON approval_request_actions (user_id);

-- 19.1 notifications
ALTER TABLE notifications
  ADD CONSTRAINT notifications_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT notifications_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES users (id);

-- 19.1 notifications — indexes
CREATE INDEX IF NOT EXISTS idx_notifications_society_id ON notifications (society_id);
CREATE INDEX IF NOT EXISTS idx_notifications_branch_id ON notifications (branch_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications (user_id);

-- 19.2 sms_logs
ALTER TABLE sms_logs
  ADD CONSTRAINT sms_logs_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT sms_logs_member_id_fkey FOREIGN KEY (member_id) REFERENCES members (id);

-- 19.2 sms_logs — indexes
CREATE INDEX IF NOT EXISTS idx_sms_logs_society_id ON sms_logs (society_id);
CREATE INDEX IF NOT EXISTS idx_sms_logs_member_id ON sms_logs (member_id);

-- 19.3 email_logs
ALTER TABLE email_logs
  ADD CONSTRAINT email_logs_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id);

-- 19.3 email_logs — indexes
CREATE INDEX IF NOT EXISTS idx_email_logs_society_id ON email_logs (society_id);

-- 19.4 number_sequences
ALTER TABLE number_sequences
  ADD CONSTRAINT number_sequences_society_id_fkey FOREIGN KEY (society_id) REFERENCES societies (id),
  ADD CONSTRAINT number_sequences_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES branches (id),
  ADD CONSTRAINT number_sequences_financial_year_id_fkey FOREIGN KEY (financial_year_id) REFERENCES financial_years (id);

-- 19.4 number_sequences — indexes
CREATE INDEX IF NOT EXISTS idx_number_sequences_society_id ON number_sequences (society_id);
CREATE INDEX IF NOT EXISTS idx_number_sequences_branch_id ON number_sequences (branch_id);
CREATE INDEX IF NOT EXISTS idx_number_sequences_financial_year_id ON number_sequences (financial_year_id);
