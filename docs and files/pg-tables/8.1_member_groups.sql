-- 5.1 member groups (rotating savings committee)
-- A group has a fixed number of members and one equal monthly share value.
-- Every member deposits the share each month; one member receives the whole
-- month's collection, and the winner cannot win twice.

BEGIN;

CREATE TABLE IF NOT EXISTS h_member_groups (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id        UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  branch_id         UUID NOT NULL REFERENCES a_branches (id) ON DELETE RESTRICT,
  group_no          VARCHAR(50) NOT NULL,                       -- Auto GRP-001
  group_name        VARCHAR(200) NOT NULL,
  share_value       NUMERIC(14,4) NOT NULL CHECK (share_value > 0), -- Equal monthly share per member
  member_limit      SMALLINT NOT NULL DEFAULT 12
                    CHECK (member_limit BETWEEN 2 AND 100),     -- How many members the group runs with
  start_date        DATE NOT NULL,
  status            VARCHAR(20) NOT NULL DEFAULT 'Active',      -- Active, Completed, Stopped
  created_by        UUID NOT NULL,
  updated_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_member_groups_no UNIQUE (society_id, group_no)
);

COMMIT;
