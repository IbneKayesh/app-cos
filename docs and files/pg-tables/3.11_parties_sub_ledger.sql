-- 3.12 parties as sub-ledgers
-- A party (b_parties) is a sub-ledger under one chart-of-accounts account.
-- Savings and DPS accounts carry the party that owns the member sub-ledger.

BEGIN;

ALTER TABLE b_parties ADD COLUMN IF NOT EXISTS account_id UUID;
ALTER TABLE c_savings_accounts ADD COLUMN IF NOT EXISTS party_id UUID;
ALTER TABLE c_dps_accounts ADD COLUMN IF NOT EXISTS party_id UUID;

-- Give every member account a sub-ledger party under its linked ledger.
INSERT INTO b_parties
  (society_id, branch_id, source_type, party_name, party_date, party_address,
   status, account_id, created_by, updated_by)
SELECT DISTINCT ON (ma.society_id, ma.branch_id, m.name_en)
       ma.society_id, ma.branch_id, 'Member Accounts', m.name_en, CURRENT_DATE,
       'Member sub-ledger', 'Active', ma.ledger_account_id,
       '00000000-0000-0000-0000-000000000000',
       '00000000-0000-0000-0000-000000000000'
  FROM c_member_accounts ma
  JOIN c_members m ON m.id = ma.member_id
 WHERE ma.ledger_account_id IS NOT NULL
   AND NOT EXISTS (
     SELECT 1
       FROM b_parties p
      WHERE p.party_name = m.name_en
        AND p.branch_id = ma.branch_id
        AND p.source_type = 'Member Accounts'
   )
 ORDER BY ma.society_id, ma.branch_id, m.name_en;

-- Point existing parties at the ledger of their member account.
UPDATE b_parties p
   SET account_id = x.ledger_account_id
  FROM (
    SELECT DISTINCT ON (p2.id) p2.id, ma.ledger_account_id
      FROM b_parties p2
      JOIN c_members m ON m.name_en = p2.party_name
      JOIN c_member_accounts ma ON ma.member_id = m.id
     WHERE p2.account_id IS NULL
       AND ma.ledger_account_id IS NOT NULL
     ORDER BY p2.id, ma.opening_date
  ) x
 WHERE p.id = x.id;

-- Backfill the party on existing savings and DPS accounts.
UPDATE c_savings_accounts s
   SET party_id = (
     SELECT p.id
       FROM c_member_accounts ma
       JOIN c_members m ON m.id = ma.member_id
       JOIN b_parties p
         ON p.party_name = m.name_en
        AND p.branch_id = s.branch_id
        AND p.source_type = 'Member Accounts'
      WHERE ma.id = s.member_account_id
      LIMIT 1
   )
 WHERE s.party_id IS NULL;

UPDATE c_dps_accounts d
   SET party_id = (
     SELECT p.id
       FROM c_member_accounts ma
       JOIN c_members m ON m.id = ma.member_id
       JOIN b_parties p
         ON p.party_name = m.name_en
        AND p.branch_id = d.branch_id
        AND p.source_type = 'Member Accounts'
      WHERE ma.id = d.member_account_id
      LIMIT 1
   )
 WHERE d.party_id IS NULL;

COMMIT;
