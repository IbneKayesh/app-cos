-- 10.4 installment_payments
-- Group 10
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS installment_payments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Payment allocation ID
  society_id        UUID NOT NULL,                                             -- Society
  schedule_id       UUID NOT NULL,                                             -- Installment schedule
  transaction_id    UUID NOT NULL,                                             -- Payment transaction
  amount            NUMERIC(19,4) NOT NULL,                                    -- Allocated amount
  principal_amount  NUMERIC(19,4) NOT NULL,                                    -- Principal allocation
  interest_amount   NUMERIC(19,4) NOT NULL,                                    -- Interest allocation
  paid_date         DATE NOT NULL,                                             -- Payment date
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()                        -- Creation time
);

COMMIT;
