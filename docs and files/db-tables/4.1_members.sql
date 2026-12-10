-- 4.1 members
-- Group 4
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS members (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Member ID
  society_id            UUID NOT NULL,                                         -- Society
  branch_id             UUID NOT NULL,                                         -- Registration branch
  member_no             VARCHAR(50) NOT NULL,                                  -- Unique membership number
  name_en               VARCHAR(200) NOT NULL,                                 -- English name
  name_bn               VARCHAR(200) NOT NULL,                                 -- Bangla name
  father_name           VARCHAR(200) NOT NULL,                                 -- Father's name
  mother_name           VARCHAR(200) NOT NULL,                                 -- Mother's name
  spouse_name           VARCHAR(200) NOT NULL,                                 -- Spouse
  gender                VARCHAR(20) NOT NULL,                                  -- Gender
  date_of_birth         DATE NOT NULL,                                         -- Birth date
  nid_number            VARCHAR(50) NOT NULL,                                  -- NID
  birth_certificate_no  VARCHAR(50) NOT NULL,                                  -- Birth certificate
  phone                 VARCHAR(20) NOT NULL,                                  -- Phone
  email                 VARCHAR(150) NOT NULL,                                 -- Email
  occupation            VARCHAR(150) NOT NULL,                                 -- Occupation
  present_address       TEXT NOT NULL,                                         -- Present address
  permanent_address     TEXT NOT NULL,                                         -- Permanent address
  photo_path            TEXT NOT NULL,                                         -- Photograph
  joining_date          DATE NOT NULL,                                         -- Membership date
  share_count           INTEGER NOT NULL,                                      -- Number of shares
  status                VARCHAR(30) NOT NULL,                                  -- Active, inactive, suspended, deceased
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Update time
);

COMMIT;
