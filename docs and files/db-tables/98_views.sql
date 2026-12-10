-- 98_views.sql
-- Derived views. Per the spec, cached balances are never authoritative: every
-- balance is computed from posted ledger movements.

CREATE OR REPLACE VIEW member_account_balances AS
SELECT
  a.id              AS member_account_id,
  a.society_id,
  a.branch_id,
  a.member_id,
  a.account_no,
  COALESCE(SUM(m.debit_amount), 0)  AS total_debit,
  COALESCE(SUM(m.credit_amount), 0) AS total_credit,
  COALESCE(SUM(m.credit_amount), 0) - COALESCE(SUM(m.debit_amount), 0) AS balance
FROM member_accounts a
LEFT JOIN (
  SELECT d.member_account_id, d.debit_amount, d.credit_amount
    FROM transaction_details d
    JOIN transactions t ON t.id = d.transaction_id AND t.status = 'posted'
) m ON m.member_account_id = a.id
GROUP BY a.id, a.society_id, a.branch_id, a.member_id, a.account_no;
