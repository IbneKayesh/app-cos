-- 8.2 fdr_profit_schedules
-- Group 8
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS fdr_profit_schedules (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),                -- Schedule ID
  society_id        UUID NOT NULL,                                             -- Society
  fdr_account_id    UUID NOT NULL,                                             -- FDR account
  period_start      DATE NOT NULL,                                             -- Period start
  period_end        DATE NOT NULL,                                             -- Period end
  principal_amount  NUMERIC(19,4) NOT NULL,                                    -- Principal
  profit_amount     NUMERIC(19,4) NOT NULL,                                    -- Profit amount
  payment_date      DATE,                                                      -- Payment date
  status            VARCHAR(30) NOT NULL                                      -- Pending, paid
);

COMMIT;
