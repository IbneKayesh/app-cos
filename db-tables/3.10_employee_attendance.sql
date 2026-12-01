-- 3.10 employee_attendance
-- Group 3
-- Generated from pre-tables/ — table is created without foreign keys;
-- all FKs, composite uniques and indexes live in 99_constraints.sql.

BEGIN;

CREATE TABLE IF NOT EXISTS employee_attendance (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),                 -- Attendance ID
  society_id       UUID NOT NULL,                                              -- Society
  branch_id        UUID NOT NULL,                                              -- Branch
  employee_id      UUID NOT NULL,                                              -- Employee
  attendance_date  DATE NOT NULL,                                              -- Attendance date
  check_in         TIMESTAMPTZ,                                                -- Check-in
  check_out        TIMESTAMPTZ,                                                -- Check-out
  status           VARCHAR(30) NOT NULL                                       -- Present, absent, leave
);

COMMIT;
