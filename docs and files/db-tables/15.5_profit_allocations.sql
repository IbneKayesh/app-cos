-- 15.5 profit_allocations
-- Group 15
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS profit_allocations (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),           -- Allocation ID
  society_id             UUID NOT NULL,                                        -- Society
  profit_calculation_id  UUID NOT NULL,                                        -- Calculation
  member_id              UUID NOT NULL,                                        -- Member
  eligible_share         NUMERIC(19,4) NOT NULL,                               -- Eligible member share
  eligible_savings       NUMERIC(19,4) NOT NULL,                               -- Eligible savings
  allocation_percentage  NUMERIC(9,6) NOT NULL,                                -- Distribution percentage
  allocated_amount       NUMERIC(19,4) NOT NULL,                               -- Allocated profit
  approved_amount        NUMERIC(19,4) NOT NULL,                               -- Approved profit
  payment_status         VARCHAR(30) NOT NULL                                 -- Pending, paid
);

COMMIT;
