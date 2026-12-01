-- 8.3 fdr_renewals
-- Group 8
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS fdr_renewals (
  id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),        -- Renewal ID
  society_id                UUID NOT NULL,                                     -- Society
  fdr_account_id            UUID NOT NULL,                                     -- Previous FDR
  new_account_id            UUID NOT NULL,                                     -- New FDR
  previous_maturity_amount  NUMERIC(19,4) NOT NULL,                            -- Previous amount
  renewed_principal         NUMERIC(19,4) NOT NULL,                            -- New principal
  new_profit_rate           NUMERIC(9,6) NOT NULL,                             -- New rate
  new_maturity_date         DATE NOT NULL,                                     -- New maturity date
  renewed_at                TIMESTAMPTZ NOT NULL,                              -- Renewal time
  approved_by               UUID NOT NULL                                     -- Approver
);

COMMIT;
