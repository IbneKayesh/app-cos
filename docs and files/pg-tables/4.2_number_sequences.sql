-- 4.2 number sequences
-- Backing sequences for auto-generated numbers. Each sequence starts after the
-- highest suffix already present, so generated values never collide.

BEGIN;

CREATE SEQUENCE IF NOT EXISTS seq_member_no;
CREATE SEQUENCE IF NOT EXISTS seq_member_account_no;
CREATE SEQUENCE IF NOT EXISTS seq_product_code;
CREATE SEQUENCE IF NOT EXISTS seq_fdr_no;
CREATE SEQUENCE IF NOT EXISTS seq_loan_no;
CREATE SEQUENCE IF NOT EXISTS seq_expense_category_code;
CREATE SEQUENCE IF NOT EXISTS seq_journal_no;

SELECT setval(
  'seq_member_no',
  COALESCE((
    SELECT max((substring(member_no from '([0-9]+)$'))::bigint) FROM c_members
  ), 0),
  true
);

SELECT setval(
  'seq_member_account_no',
  COALESCE((
    SELECT max((substring(account_no from '([0-9]+)$'))::bigint) FROM c_member_accounts
  ), 0),
  true
);

SELECT setval(
  'seq_product_code',
  COALESCE((
    SELECT max((substring(code from '([0-9]+)$'))::bigint) FROM c_products
  ), 0),
  true
);

SELECT setval(
  'seq_fdr_no',
  COALESCE((
    SELECT max((substring(fdr_no from '([0-9]+)$'))::bigint) FROM c_fdr_accounts
  ), 0),
  true
);

SELECT setval(
  'seq_loan_no',
  COALESCE((
    SELECT max((substring(loan_no from '([0-9]+)$'))::bigint) FROM c_loans
  ), 0),
  true
);

SELECT setval(
  'seq_expense_category_code',
  COALESCE((
    SELECT max((substring(code from '([0-9]+)$'))::bigint) FROM b_expense_categories
  ), 0),
  true
);

SELECT setval(
  'seq_journal_no',
  COALESCE((
    SELECT max((substring(journal_no from '([0-9]+)$'))::bigint) FROM b_journal_entries
  ), 0),
  true
);

COMMIT;
