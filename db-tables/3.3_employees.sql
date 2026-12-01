-- 3.3 employees
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS employees (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),                 -- Employee ID
  society_id       UUID NOT NULL,                                              -- Society
  branch_id        UUID NOT NULL,                                              -- Assigned branch
  user_id          UUID,                                                       -- Linked login account
  employee_code    VARCHAR(50) NOT NULL,                                       -- Employee number
  name_en          VARCHAR(200) NOT NULL,                                      -- English name
  name_bn          VARCHAR(200) NOT NULL,                                      -- Bangla name
  father_name      VARCHAR(200) NOT NULL,                                      -- Father's name
  mother_name      VARCHAR(200) NOT NULL,                                      -- Mother's name
  gender           VARCHAR(20) NOT NULL,                                       -- Gender
  date_of_birth    DATE NOT NULL,                                              -- Birth date
  nid_number       VARCHAR(50) NOT NULL,                                       -- NID
  phone            VARCHAR(20) NOT NULL,                                       -- Phone
  email            VARCHAR(150) NOT NULL,                                      -- Email
  address          TEXT NOT NULL,                                              -- Address
  department_id    UUID NOT NULL,                                              -- Department
  designation_id   UUID NOT NULL,                                              -- Designation
  joining_date     DATE NOT NULL,                                              -- Joining date
  employment_type  VARCHAR(30) NOT NULL,                                       -- Permanent, contractual
  basic_salary     NUMERIC(19,4) NOT NULL,                                     -- Basic salary
  status           VARCHAR(30) NOT NULL,                                       -- Employment status
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()                         -- Creation time
);

COMMIT;
