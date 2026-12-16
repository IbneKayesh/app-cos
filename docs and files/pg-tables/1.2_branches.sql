-- 1.2 branches
-- Group 1
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS a_branches (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),                    -- Branch ID
  society_id    UUID NOT NULL,                                                 -- Parent society
  branch_code   VARCHAR(30) NOT NULL,                                          -- Unique branch code within society
  name_en       VARCHAR(200) NOT NULL,                                         -- Branch name English
  name_bn       VARCHAR(200),                                                  -- Branch name Bangla
  manager_id    UUID,                                                          -- Branch manager staff ID
  phone         VARCHAR(20),                                                   -- Branch phone
  email         VARCHAR(150),                                                  -- Branch email
  address_en    TEXT,                                                          -- Branch address
  address_bn    TEXT,                                                          -- Bangla address
  opening_date  DATE NOT NULL,                                                 -- Branch opening date
  status        VARCHAR(20) NOT NULL,                                          -- Active, Inactive, Stopped
  created_by    UUID NOT NULL,
  updated_by    UUID NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),                            -- Creation time
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()                            -- Update time
);

COMMIT;