-- 2.8 centralized approval requests and notifications
-- One approval table serves every module. The request keeps the entity type,
-- action, target record and payload so one queue can review and apply it.

BEGIN;

CREATE TABLE IF NOT EXISTS b_approval_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  society_id    UUID NOT NULL,
  branch_id     UUID,
  request_no    VARCHAR(50) NOT NULL,
  entity_type   VARCHAR(40) NOT NULL,                 -- Member, Employee, Savings Account, DPS Account, FDR Account, Loan
  action        VARCHAR(30) NOT NULL DEFAULT 'Create', -- Create, Close, Approve
  entity_id     UUID,
  title         VARCHAR(200) NOT NULL,
  payload       JSONB NOT NULL DEFAULT '{}'::jsonb,
  status        VARCHAR(20) NOT NULL DEFAULT 'Pending', -- Pending, Approved, Rejected
  requested_by  UUID,
  reviewed_by   UUID,
  reviewed_at   TIMESTAMPTZ,
  decision_note TEXT,
  created_by    UUID,
  updated_by    UUID,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_approval_requests_no UNIQUE (society_id, request_no)
);

CREATE INDEX IF NOT EXISTS idx_approval_requests_society ON b_approval_requests (society_id);
CREATE INDEX IF NOT EXISTS idx_approval_requests_branch ON b_approval_requests (branch_id);
CREATE INDEX IF NOT EXISTS idx_approval_requests_status ON b_approval_requests (society_id, status);
CREATE INDEX IF NOT EXISTS idx_approval_requests_entity ON b_approval_requests (entity_type, entity_id);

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

CREATE INDEX IF NOT EXISTS idx_notifications_society ON b_notifications (society_id);
CREATE INDEX IF NOT EXISTS idx_notifications_branch ON b_notifications (branch_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON b_notifications (user_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON b_notifications (society_id, status);

COMMIT;
