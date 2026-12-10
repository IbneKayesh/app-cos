-- 7.2 dps_schedules
-- Group 7
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS dps_schedules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Schedule ID
  society_id      UUID NOT NULL,                                               -- Society
  dps_account_id  UUID NOT NULL,                                               -- DPS account
  installment_no  INTEGER NOT NULL,                                            -- Installment number
  due_date        DATE NOT NULL,                                               -- Due date
  due_amount      NUMERIC(19,4) NOT NULL,                                      -- Amount due
  paid_amount     NUMERIC(19,4) NOT NULL,                                      -- Amount paid
  paid_date       DATE,                                                        -- Payment date
  status          VARCHAR(30) NOT NULL                                        -- Pending, partial, paid, overdue
);

COMMIT;
