-- 5.1 member groups (rotating savings committee)
-- A group has a fixed number of members and one equal monthly share value.
-- Every member deposits the share each month; one member receives the whole
-- month's collection, and the winner cannot win twice.

BEGIN;

CREATE TABLE IF NOT EXISTS c_member_groups (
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

CREATE TABLE IF NOT EXISTS c_member_group_members (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  group_id      UUID NOT NULL REFERENCES c_member_groups (id) ON DELETE CASCADE,
  member_id     UUID NOT NULL REFERENCES c_members (id) ON DELETE RESTRICT,
  joined_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  status        VARCHAR(20) NOT NULL DEFAULT 'Active',
  created_by    UUID NOT NULL,
  updated_by    UUID NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_group_members UNIQUE (group_id, member_id)
);

CREATE TABLE IF NOT EXISTS c_member_group_deposits (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  group_id      UUID NOT NULL REFERENCES c_member_groups (id) ON DELETE CASCADE,
  member_id     UUID NOT NULL REFERENCES c_members (id) ON DELETE RESTRICT,
  cycle_month   SMALLINT NOT NULL CHECK (cycle_month >= 1),     -- Month 1..member_limit
  deposit_date  DATE NOT NULL,
  amount        NUMERIC(14,4) NOT NULL CHECK (amount > 0),     -- Always the group's share value
  status        VARCHAR(20) NOT NULL DEFAULT 'Paid',
  created_by    UUID NOT NULL,
  updated_by    UUID NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_group_deposits_month UNIQUE (group_id, member_id, cycle_month)
);

CREATE TABLE IF NOT EXISTS c_member_group_payouts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id        UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  group_id          UUID NOT NULL REFERENCES c_member_groups (id) ON DELETE CASCADE,
  cycle_month       SMALLINT NOT NULL CHECK (cycle_month >= 1),
  winner_member_id  UUID NOT NULL REFERENCES c_members (id) ON DELETE RESTRICT,
  payout_date       DATE NOT NULL,
  amount            NUMERIC(14,4) NOT NULL CHECK (amount > 0), -- Month collection
  status            VARCHAR(20) NOT NULL DEFAULT 'Paid',
  created_by        UUID NOT NULL,
  updated_by        UUID NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_group_payouts_month UNIQUE (group_id, cycle_month),
  CONSTRAINT uq_group_payout_winner UNIQUE (group_id, winner_member_id)
);

CREATE INDEX IF NOT EXISTS idx_group_members_group ON c_member_group_members (group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_member ON c_member_group_members (member_id);
CREATE INDEX IF NOT EXISTS idx_group_deposits_group ON c_member_group_deposits (group_id, cycle_month);
CREATE INDEX IF NOT EXISTS idx_group_deposits_member ON c_member_group_deposits (member_id);
CREATE INDEX IF NOT EXISTS idx_group_payouts_group ON c_member_group_payouts (group_id);
CREATE INDEX IF NOT EXISTS idx_group_payouts_winner ON c_member_group_payouts (winner_member_id);

DO $$
DECLARE
  target text;
  tables text[] := ARRAY[
    'c_member_groups', 'c_member_group_members',
    'c_member_group_deposits', 'c_member_group_payouts'
  ];
BEGIN
  FOREACH target IN ARRAY tables LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_audit_%s ON %I', target, target);
    EXECUTE format(
      'CREATE TRIGGER trg_audit_%s AFTER INSERT OR UPDATE OR DELETE ON %I
         FOR EACH ROW EXECUTE FUNCTION fn_audit_row()',
      target,
      target
    );
  END LOOP;
END;
$$;

COMMIT;
