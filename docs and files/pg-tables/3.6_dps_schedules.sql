-- 3.6 dps_schedules
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_dps_schedules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),                  -- Schedule ID
  society_id      UUID NOT NULL,                                               -- Society
  branch_id       UUID NOT NULL,                                     -- Branch
  dps_account_id  UUID NOT NULL,                                               -- DPS account
  installment_no  INTEGER NOT NULL,                                            -- Installment number
  due_date        DATE NOT NULL,                                               -- Due date
  due_amount      NUMERIC(19,4) NOT NULL,                                      -- Amount due
  paid_amount     NUMERIC(19,4) NOT NULL,                                      -- Amount paid
  paid_date       DATE,                                                        -- Payment date
  status             VARCHAR(20) NOT NULL,                                     -- Pending, partial, paid, overdue
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;