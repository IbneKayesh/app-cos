-- 9.5 guarantor_obligations
-- Group 9
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS guarantor_obligations (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),             -- Obligation ID
  society_id           UUID NOT NULL,                                          -- Society
  guarantor_member_id  UUID NOT NULL,                                          -- Guarantor
  loan_account_id      UUID NOT NULL,                                          -- Related loan
  obligation_amount    NUMERIC(19,4) NOT NULL,                                 -- Guarantee exposure
  released_amount      NUMERIC(19,4) NOT NULL,                                 -- Released exposure
  effective_date       DATE NOT NULL,                                          -- Start date
  released_date        DATE,                                                   -- Release date
  status               VARCHAR(30) NOT NULL                                   -- Active, released
);

COMMIT;
