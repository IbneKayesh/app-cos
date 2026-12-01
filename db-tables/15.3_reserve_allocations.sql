-- 15.3 reserve_allocations
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS reserve_allocations (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Allocation ID
  society_id             UUID NOT NULL,                                        -- Society
  profit_period_id       UUID NOT NULL,                                        -- Profit period
  reserve_fund_id        UUID NOT NULL,                                        -- Reserve fund
  allocation_percentage  NUMERIC(5,2) NOT NULL,                                -- Applied percentage
  allocation_amount      NUMERIC(19,4) NOT NULL,                               -- Allocated amount
  journal_entry_id       UUID,                                                 -- Journal
  approved_by            UUID NOT NULL                                        -- Approver
);

COMMIT;
