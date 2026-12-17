

CREATE TABLE IF NOT EXISTS h_member_group_deposits (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  group_id      UUID NOT NULL REFERENCES h_member_groups (id) ON DELETE CASCADE,
  member_id     UUID NOT NULL REFERENCES b_members (id) ON DELETE RESTRICT,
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