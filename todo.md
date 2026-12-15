pending: (need to do now)

UI/UX + API
1. Expenses Categories (2.8_expense_categories.sql) + FD Accounts (3.5_fdr_accounts.sql), with create party as like - savings/dps accounts
2. Expenses (additional forms like savings entries)

DB
1. 4.2_number_sequences.sql, 4.3_drop_number_sequences.sql, does not require, run time calculate number from current table
2. docs and files/pg-tables/*.sql some columns and table name has been updated, so that need to update app-back/src/routes/*.js here queries
3. remove file app-back/src/utils/posting.js, create a new file for journal entries in that routes/*.js there many files still there many times are used journal entries need to make them centerilzes


features (will do later or future):

1. Loan
2. Member Groups