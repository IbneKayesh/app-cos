-- 3.1 members
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS c_members (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Member ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Registration branch
  member_no             VARCHAR(50) NOT NULL,                                  -- Unique membership number
  member_group          VARCHAR(50) NOT NULL,                                  -- Membership group name (General, Employees, References)
  member_role          VARCHAR(50) NOT NULL,                                  -- Membership group name (General, Users, Admin, Supar Admin)
  login_password        VARCHAR(50) NOT NULL,                                  -- Login Password
  name_en               VARCHAR(200) NOT NULL,                                 -- English name
  name_bn               VARCHAR(200),                                 -- Bangla name
  father_name           VARCHAR(200),                                 -- Father's name
  mother_name           VARCHAR(200),                                 -- Mother's name
  spouse_name           VARCHAR(200),                                 -- Spouse
  gender                VARCHAR(20) NOT NULL,                                  -- Gender
  date_of_birth         DATE,                                         -- Birth date
  nid_number            VARCHAR(50),                                  -- NID
  birth_certificate_no  VARCHAR(50),                                  -- Birth certificate
  phone                 VARCHAR(20),                                  -- Phone
  email                 VARCHAR(150),                                 -- Email
  occupation            VARCHAR(150),                                 -- Occupation
  present_address       TEXT,                                         -- Present address
  permanent_address     TEXT,                                         -- Permanent address
  photo_path            TEXT,                                         -- Photograph
  joining_date          DATE NOT NULL DEFAULT now(),                                         -- Membership date
  share_count           INTEGER NOT NULL DEFAULT 0,                                      -- Number of shares
  status                VARCHAR(20) NOT NULL,                                  -- Active, Inactive, Stopped
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
