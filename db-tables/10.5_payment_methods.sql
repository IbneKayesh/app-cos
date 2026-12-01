-- 10.5 payment_methods
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS payment_methods (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),              -- Payment method ID
  society_id          UUID NOT NULL,                                           -- Society
  name                VARCHAR(100) NOT NULL,                                   -- Cash, bank, bKash, etc.
  code                VARCHAR(30) NOT NULL,                                    -- Method code
  requires_reference  BOOLEAN NOT NULL,                                        -- External reference requirement
  is_active           BOOLEAN NOT NULL                                        -- Active status
);

COMMIT;
