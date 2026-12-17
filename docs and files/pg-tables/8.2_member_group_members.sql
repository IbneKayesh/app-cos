
CREATE TABLE IF NOT EXISTS h_member_group_members (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  group_id      UUID NOT NULL REFERENCES h_member_groups (id) ON DELETE CASCADE,
  member_id     UUID NOT NULL REFERENCES b_members (id) ON DELETE RESTRICT,
  joined_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  status        VARCHAR(20) NOT NULL DEFAULT 'Active',
  created_by    UUID NOT NULL,
  updated_by    UUID NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_group_members UNIQUE (group_id, member_id)
);