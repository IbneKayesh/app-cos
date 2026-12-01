-- 4.3 member_nominees
-- Group 4
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS member_nominees (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),                   -- Nominee ID
  society_id     UUID NOT NULL,                                                -- Society
  member_id      UUID NOT NULL,                                                -- Member
  name_en        VARCHAR(200) NOT NULL,                                        -- Nominee name
  name_bn        VARCHAR(200) NOT NULL,                                        -- Bangla name
  relationship   VARCHAR(100) NOT NULL,                                        -- Relationship
  nid_number     VARCHAR(50) NOT NULL,                                         -- NID
  phone          VARCHAR(20) NOT NULL,                                         -- Phone
  address        TEXT NOT NULL,                                                -- Address
  percentage     NUMERIC(5,2) NOT NULL,                                        -- Nominee allocation percentage
  document_path  TEXT NOT NULL                                                -- Nominee document
);

COMMIT;
