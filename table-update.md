create all fk constrains-
file name
    - table name
        - foreign keys
1.1_societies
    - a_societies
1.2_branches
    - a_branches
        - society_id

2.1_financial_years
    - b_financial_years
        - society_id
2.2_accounting_periods
    - b_accounting_periods
        - society_id, financial_year_id
2.3_chart_of_accounts
    - b_chart_of_accounts
        - society_id
[x] 2.4_branches_coa        b_branches_coa          branch_id, chart_of_accounts_id
2.5_products
    - b_products
        - society_id, chart_of_accounts_id
[x] 2.6_expense_categories  b_expense_categories    society_id
2.8_members
    - b_members
        - society_id, branch_id
[x] 2.9_member_login        b_member_login          society_id, branch_id, member_id

[x] 3.1_expense_cat_branch  c_expense_cat_branch    society_id, branch_id, category_id, chart_of_accounts_id, party_id (nullable)
3.2_savings_accounts
    - c_savings_accounts
        - society_id, branch_id, member_id, product_id, chart_of_accounts_id, party_id (nullable)
3.3_dps_accounts        c_dps_accounts          society_id, branch_id, member_id, product_id, chart_of_accounts_id, party_id (nullable), savings_id
3.5_fdr_accounts        c_fdr_accounts          society_id, branch_id, member_id, product_id, chart_of_accounts_id, party_id (nullable), savings_id
3.6_loan_accounts       c_loan_accounts         society_id, branch_id, member_id, product_id, chart_of_accounts_id, party_id (nullable), savings_id
3.7_parties             c_parties               society_id, branch_id, chart_of_accounts_id, account_id

4.1_journal_entries     d_journal_entries       society_id, branch_id, financial_year_id, accounting_period_id
4.2_journal_lines       d_journal_lines         society_id, branch_id, journal_entry_id, account_id, party_id

5.1_dps_schedules       e_dps_schedules         society_id, branch_id, account_id, journal_entry_id (nullable)
5.2_loan_schedules      e_loan_schedules        society_id, branch_id, account_id, journal_entry_id (nullable)
5.3_loan_penalties      e_loan_penalties        society_id, branch_id, account_id, journal_entry_id (nullable)

6.1_approval_requests   f_approval_requests     society_id, branch_id
6.2_notifications       f_notifications         society_id, branch_id, member_id 

7.1_audit_logs          g_audit_logs

8.1_member_groups           h_member_groups
8.2_member_group_members    h_member_group_members
8.3_member_group_deposits   h_member_group_deposits
8.4_member_group_payouts    h_member_group_payouts