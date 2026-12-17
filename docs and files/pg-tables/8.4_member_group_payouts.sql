

CREATE TABLE IF NOT EXISTS h_member_group_payouts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id        UUID NOT NULL REFERENCES a_societies (id) ON DELETE RESTRICT,
  group_id          UUID NOT NULL REFERENCES h_member_groups (id) ON DELETE CASCADE,
  cycle_month       SMALLINT NOT NULL CHECK (cycle_month >= 1),
  winner_member_id  UUID NOT NULL REFERENCES b_members (id) ON DELETE RESTRICT,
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