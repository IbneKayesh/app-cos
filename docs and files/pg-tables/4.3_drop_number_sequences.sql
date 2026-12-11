-- Numbering is derived from the highest existing number inside each society
-- (see app-back/src/utils/numbers.js), so the global sequences are no longer
-- used.
BEGIN;

DROP SEQUENCE IF EXISTS
  seq_member_no,
  seq_member_account_no,
  seq_product_code,
  seq_fdr_no,
  seq_loan_no,
  seq_expense_category_code,
  seq_journal_no;

COMMIT;
