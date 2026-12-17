CREATE TABLE IF NOT EXISTS b_notifications (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id   UUID NOT NULL,
  branch_id    UUID,
  user_id      UUID,                                    -- Recipient c_members.id; null means branch-wide
  title        VARCHAR(200) NOT NULL,
  message      TEXT NOT NULL,
  category     VARCHAR(40) NOT NULL DEFAULT 'General',  -- Approval, Account, Installment, Maturity, Loan, Transfer
  entity_type  VARCHAR(40),
  entity_id    UUID,
  status       VARCHAR(20) NOT NULL DEFAULT 'Unread',   -- Unread, Read
  created_by   UUID,
  read_at      TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
