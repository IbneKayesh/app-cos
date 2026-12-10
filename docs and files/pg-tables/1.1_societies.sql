-- 1.1 societies
-- Group 1
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS a_societies (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),            -- Unique society ID
  society_code          VARCHAR(30) NOT NULL UNIQUE,                           -- Society registration/system code
  name_en               VARCHAR(200) NOT NULL,                                 -- Society name in English
  name_bn               VARCHAR(200) NOT NULL,                                 -- Society name in Bangla
  registration_no       VARCHAR(100) NOT NULL,                                 -- Government registration number
  registration_date     DATE NOT NULL,                                         -- Registration date
  logo                  TEXT NOT NULL,                                         -- Society logo path
  email                 VARCHAR(150) NOT NULL,                                 -- Official email
  phone                 VARCHAR(20) NOT NULL,                                  -- Contact number
  address_en            TEXT NOT NULL,                                         -- English address
  address_bn            TEXT NOT NULL,                                         -- Bangla address
  country               VARCHAR(100) NOT NULL,                                 -- Country
  currency_code         VARCHAR(3) NOT NULL,                                   -- Default currency, BDT
  timezone              VARCHAR(50) NOT NULL,                                  -- Default timezone, Asia/Dhaka
  financial_year_start  SMALLINT NOT NULL,                                     -- Financial year starting month
  status                VARCHAR(20) NOT NULL,                                  -- Active, suspended, closed
  created_by            UUID NOT NULL,
  updated_by            UUID NOT NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),                    -- Creation time
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()                    -- Last update
);

COMMIT;
