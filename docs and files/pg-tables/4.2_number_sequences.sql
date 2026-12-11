
-- 4.2 number sequences
-- Initialize sequences safely, including when tables are empty.

BEGIN;

CREATE SEQUENCE IF NOT EXISTS seq_member_no MINVALUE 1 START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_member_account_no MINVALUE 1 START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_product_code MINVALUE 1 START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_fdr_no MINVALUE 1 START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_loan_no MINVALUE 1 START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_expense_category_code MINVALUE 1 START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_journal_no MINVALUE 1 START WITH 1;

SELECT setval(
  'seq_member_no',
  GREATEST(COALESCE((
    SELECT max((substring(member_no from '([0-9]+)$'))::bigint)
    FROM c_members
  ), 1), 1),
  EXISTS (SELECT 1 FROM c_members)
);

SELECT setval(
  'seq_member_account_no',
  GREATEST(COALESCE((
    SELECT max((substring(account_no from '([0-9]+)$'))::bigint)
    FROM c_member_accounts
  ), 1), 1),
  EXISTS (SELECT 1 FROM c_member_accounts)
);

SELECT setval(
  'seq_product_code',
  GREATEST(COALESCE((
    SELECT max((substring(product_code from '([0-9]+)$'))::bigint)
    FROM a_products
  ), 1), 1),
  EXISTS (SELECT 1 FROM a_products)
);

SELECT setval(
  'seq_fdr_no',
  GREATEST(COALESCE((
    SELECT max((substring(fdr_no from '([0-9]+)$'))::bigint)
    FROM c_fdr_accounts
  ), 1), 1),
  EXISTS (SELECT 1 FROM c_fdr_accounts)
);

SELECT setval(
  'seq_loan_no',
  GREATEST(COALESCE((
    SELECT max((substring(loan_no from '([0-9]+)$'))::bigint)
    FROM c_loans
  ), 1), 1),
  EXISTS (SELECT 1 FROM c_loans)
);

SELECT setval(
  'seq_expense_category_code',
  GREATEST(COALESCE((
    SELECT max((substring(code from '([0-9]+)$'))::bigint)
    FROM b_expense_categories
  ), 1), 1),
  EXISTS (SELECT 1 FROM b_expense_categories)
);

SELECT setval(
  'seq_journal_no',
  GREATEST(COALESCE((
    SELECT max((substring(journal_no from '([0-9]+)$'))::bigint)
    FROM b_journal_entries
  ), 1), 1),
  EXISTS (SELECT 1 FROM b_journal_entries)
);

COMMIT;
