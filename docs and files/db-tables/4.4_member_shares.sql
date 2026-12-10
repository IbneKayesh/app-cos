-- 4.4 member_shares
-- Group 4
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS member_shares (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Share transaction ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Branch
  member_id             UUID NOT NULL,                                         -- Member
  share_certificate_no  VARCHAR(100) NOT NULL,                                 -- Certificate number
  transaction_type      VARCHAR(30) NOT NULL,                                  -- Purchase, transfer, refund
  quantity              INTEGER NOT NULL,                                      -- Share quantity
  unit_price            NUMERIC(19,4) NOT NULL,                                -- Price per share
  total_amount          NUMERIC(19,4) NOT NULL,                                -- Total value
  transaction_date      DATE NOT NULL,                                         -- Date
  status                VARCHAR(30) NOT NULL                                  -- Status
);

COMMIT;
